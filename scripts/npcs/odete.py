# Mestra Odete, esculpida: a mesma do jogo (coque grisalho com a flor rosa, óculos redondos dourados, argolas, vestido roxo de mangas largas, xale lilás de pontas e o cajado da estrela).
# python3 odete.py --saida=x.png [--pose=busto --lado= --cy= --vista=] [--so=rosto,cabelo]
import pickle, zlib
from cara import *
from damas import *
import coisas, ossos
CACHE = '/tmp/oficina/odete'; os.makedirs(CACHE, exist_ok=True)
FICHA = dict(rugas=.24, adunco=.0, magro=.0, corado=1.25, caido=.20, olho=1.26, nariz=.74, queixo=.95, boca=.98, labio=1.55, batom=1.35, nariz_cor=.35, bochecha=.9, fofa=1.0, canto=.0066, sorriso=.3, sobrolho=.62, maxilar=.95, pescoco=.78)


def monta_rosto():
    V, m = cabeca(FICHA); G, P = olhos(); di, bx, li = dentes(); return {'pele': m, 'olhoE': G[0], 'olhoD': G[1], 'palpE': P[0], 'palpD': P[1], 'dente': di, 'dente2': bx, 'lingua': li, 'sobr': sobrancelhas(V, dict(brabo=-.45, cheia=.70)), 'cilio': cilios(FICHA)}
def monta_cabelo():
    """touca penteada com a risca no meio, que cobre metade das orelhas; o coque no alto"""
    V = Barro((-.20, -.20, 1.53), (.20, .24, 1.93), .0032); V.bola((0, .026, 1.742), (.134, .160, .134), .01); V.par(lambda l: V.bola((l * .098, .022, 1.690), (.046, .084, .070), .05)); V.bola((0, .118, 1.655), (.088, .062, .070), .05); R = Barro(V.lo, V.lo + (V.n - 1) * V.h, .0032); R.D = np.full(V.n, 9.0, F); R.bola((0, -.170, 1.640), (.101, .150, .152), .01); X, Y, Z = V.grade(); ma = V.D.copy(); V.D = np.maximum(V.D, -R.D).astype(F); V.D = np.maximum(V.D, np.interp(Y, [-.06, .06, .14], [1.648, 1.622, 1.585]) - Z).astype(F); S = Barro(V.lo, V.lo + (V.n - 1) * V.h, .0032); S.D = ma.astype(F); v, f, _ = V.malha(); L = [(v, f, {'fio': np.full(len(v), .25, F), 'comp': np.full(len(v), .5, F), 'tom': np.full(len(v), .30, F)})]; rs = np.random.RandomState(5)
    for l in LADOS:      # da risca para os lados e para trás
        for k in range(20):
            t = k / 19; e0 = 31 + 81 * t; d = [(l * (3 if e0 < 90 else 177), e0 if e0 < 90 else 180 - e0), (l * (34 + 26 * t), 21 + 53 * t), (l * (58 + 23 * t), -5 + 69 * t), (l * (82 + 17 * t), -21 + 75 * t), (l * 130, -20 + 64 * t), (l * 168, -26 + 62 * t)]; p, n = linha(S, d, .0026 + .0016 * (k % 2), 26); L.append(mecha(p, .0120 * rs.uniform(.9, 1.15), .0062, n, 20 * k + (l > 0), 40, 14, 5, .26, .55, .12))
    for k in range(17):      # da nuca para o coque
        q = k - 8; p, n = linha(S, [(180 + q * 9, -41 + abs(q) * 2.0), (180 + q * 7.6, -4), (180 + q * 7.4, 34), (180 + q * 10, 66)], .0070 + .0016 * (k % 2), 22); L.append(mecha(p, .0150, .0066, n, 700 + k, 30, 14, 5, .26, .7, .2))
    c = np.array((0, .046, 1.940)); B = []
    for k in range(15):
        a = k * 2 * PI / 15; P = [c + np.array((math.cos(a + w) * .080 * r, math.sin(a + w) * .080 * r, h)) for w, r, h in ((0, .62, -.070), (.55, .96, -.040), (1.15, 1.03, .004), (1.75, .78, .044), (2.35, .34, .064), (2.8, .04, .066))]; n = P[2] - c; B.append(mecha(P, .0215, .0125, n, 800 + k, 36, 16, 6, .24, .8, .3))
    V2 = Barro(c - .11, c + .11, .0035); V2.bola(c, (.066, .066, .058), .0); v, f, _ = V2.malha(); B.append((v, f, {'fio': np.full(len(v), .2, F), 'comp': np.full(len(v), .5, F), 'tom': np.full(len(v), .2, F)})); return {'cabelo': une(L), 'coque': une(B)}
def monta_enfeites():
    q = []; yy = -.1490
    for l in LADOS: c = (l * .0480, yy, 1.6755); t = np.linspace(0, 2 * PI, 33); q.append(cano([(c[0] + math.cos(a) * .0345, c[1] + .010 * (math.cos(a) * l) ** 2 * (math.cos(a) * l > 0), c[2] + math.sin(a) * .0335) for a in t], [.0036, .0036], 9, 2)); q.append(cano([(l * .0820, yy + .010, 1.683), (l * .1060, -.100, 1.686), (l * .1290, -.030, 1.688), (l * .1360, .030, 1.684)], [.0030, .0026], 7, 5))
    q.append(cano([(-.0150, yy + .001, 1.6860), (-.006, yy - .0085, 1.6925), (.006, yy - .0085, 1.6925), (.0150, yy + .001, 1.6860)], [.0030, .0030], 8, 5)); pe, mi = flor(); return {'oculos': une(q), 'brinco': une([argola(l) for l in LADOS]), 'flor': pe, 'miolo_flor': mi}
def flor(m=24, n_=16):
    """a flor do coque: cinco pétalas e o miolo; poucas faces = a versão leve"""
    n = np.array((.42, -.88, .20)); n /= np.linalg.norm(n); x = np.cross((0, 0, 1), n); x /= np.linalg.norm(x); y = np.cross(n, x); c = np.array((.092, -.026, 1.925)); G = np.stack([x, n, y], 1); pe = []
    for k in range(5): a = k * 2 * PI / 5 + .3; v, f, _ = globo((0, 0, 0), (.0215, .0062, .0240), m, n_, (0, 1, 0)); v = v.copy(); v[:, 1] += 8 * v[:, 0] ** 2; v[:, 2] += .0265; r = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]]); pe.append(((v @ r.T) @ G.T + c + n * .004 * (k % 2), f[:, ::-1], {}))
    return une(pe), globo(c + n * .0085, .0125, max(8, m - 4), max(5, n_ - 2), tuple(n))[:2] + ({},)
def monta_vestido():
    V, m = corpete(.7); L = {'camisa': m}; U = Barro((-.34, -.27, 1.00), (.34, .24, 1.50), .005); X, Y, Z = U.grade(); U.D = V.ler(np.stack([X, Y, Z], -1).reshape(-1, 3)).reshape(U.n).astype(F); U.D[(Z > 1.45)] = .05; U.par(lambda l: U.tubo([OMBRO * (l, 1, 1) + (-l * .03, 0, .026), OMBRO * (l, 1, 1) + (l * .014, 0, -.045), COTOV * (l, 1, 1) + (0, 0, .03)], [.060, .074, .062], .02)); U.cone((0, .006, 1.40), (0, .010, 1.49), .070, .060, .01); L['xale'] = xale(U, None, 66, -6, 19, 20, 11, .013, ruga=.011)
    for l, n in ((1, 'E'), (-1, 'D')): L['manga' + n], L['boca' + n] = manga_larga(l, .098, .064, 1 + l); L['nu' + n] = antebraco(l); L['mao' + n] = mao_nua(l, 'punho' if n == 'D' else 'solta')
    t = np.linspace(0, 2 * PI, 33); L['gola'] = cano([(math.sin(a) * .080, -math.cos(a) * .074 + .004, 1.440 - .008 * math.cos(a)) for a in t], [.0095, .0095], 10, 2); return L
def monta_saias():
    k = dict(dobras=.036, sem=2, larg=9); s = saia(.995, .050, (.158, .121), (.335, .300), n=80, m=220, **k); P = saia(.995, .050, (.158, .121), (.335, .300), n=80, m=220, so_P=True, **k); b = [tuple(q) for q in P[-1][::4]]; b.append(b[0]); return {'saia': s, 'debrum': cano(b, [.0085, .0085], 8, 2), 'sobre': saia(1.000, .165, (.168, .131), (.334, .300), abre=27, n=70, m=200, **k), 'cinto': cinto(.988, .050, .017, .012)}
def monta_sapatos(): return {k + n: q for l, n in ((1, 'E'), (-1, 'D')) for k, q in zip(('bota', 'sola'), botas(l, .17))}
def monta_cajado():
    H = Barro((-.035, -.035, -1.20), (.035, .035, .64), .0035); H.tubo([(.004, 0, -1.18), (0, 0, -.40), (-.006, 0, .10), (0, 0, .60)], [.0185, .020, .0205, .0225], .004); X, Y, Z = H.grade(); H.soma(.0013 * np.sin(np.arctan2(Y, X) * 5 + Z * 14 + 3 * H.ruido(.09, 2, 2)) + .0012 * np.sin(Z * 44) + .0010 * H.ruido(.02, 3, 2)); est = coisas.lamina([(math.sin(i * PI / 5) * (.046 if i % 2 else .116), .74 + math.cos(i * PI / 5) * (.046 if i % 2 else .116)) for i in range(10)], .036, .045, .0018); t = np.linspace(0, 2 * PI, 49); A = [cano([(math.sin(a) * .137, 0, .74 + math.cos(a) * .137) for a in t], [.0090, .0090], 10, 2)] + [torno([(.019, z - .012), (.028, z - .011), (.0315, z), (.028, z + .011), (.019, z + .012)], 26, n=3) for z in (.585, .505, -.10)] + [torno([(0, -1.19), (.020, -1.19), (.025, -1.165), (.0235, -1.10), (.019, -1.095)], 22, n=1)]
    return {'solta_madeira': coisas.leva(H.malha()), 'solta_estrela': coisas.leva(est), 'solta_ouro': coisas.leva(une(A))}
GRUPOS = [monta_rosto, monta_cabelo, monta_enfeites, monta_vestido, monta_saias, monta_sapatos, monta_cajado]
def partes(so=None):
    """as malhas de cada grupo, guardadas em disco: só refaz o grupo cujo código mudou"""
    import inspect; R = {}; aq = os.path.dirname(os.path.abspath(__file__)); le = lambda *a: ''.join(open(os.path.join(aq, q)).read() for q in a); fontes = dict(rosto=('cara.py',), cabelo=('cara.py', 'damas.py'), enfeites=('damas.py',), vestido=('damas.py', 'roupa.py'), saias=('roupa.py',), sapatos=('barro.py',), cajado=('coisas.py',))
    for g in GRUPOS:
        n = g.__name__[6:]
        if so and n not in so: continue
        q = f'{CACHE}/{n}-{zlib.crc32((le("barro.py", *fontes[n]) + inspect.getsource(g) + (repr(FICHA) if n == "rosto" else "")).encode()):08x}.pkl'
        if not os.path.exists(q): m = g(); pickle.dump({k: (np.asarray(x[0], F), np.asarray(x[1]), x[2] if len(x) > 2 else {}) for k, x in m.items()}, open(q + str(os.getpid()), 'wb')); os.replace(q + str(os.getpid()), q)
        R.update(pickle.load(open(q, 'rb')))
    return R


def materiais(busto=False):
    pele = m_pele('#d8b094', viva='#d8503e', funda='#8a5a52', labio='#9c1830', velho=.10); pelo = m_pelo('#77727f', '#c4bfcc', '#eeeaf2', nome='cabelo'); pelo2 = m_pelo('#77727f', '#ccc7d4', '#f2eef6', nome='coque'); ro = m_pano('#3c1460', '#7030a4', '#a868d8', trama=420, nome='vestido'); es = m_pano('#26104a', '#46207a', '#7a4cb4', trama=420, nome='sobre'); xa = m_pano('#9a84b6', '#d8c6ec', '#f6ecff', trama=300, nome='xale', borda=('#b898d4', 'borda', '#f4e6ff')); ou = m_aco('#4a2e0c', '#b8842c', '#ffe49a', nome='ouro') if busto else m_aco('#40260a', '#a87420', '#eec468', nome='ouro'); dente = m_osso()
    M = dict(pele=pele, dente=dente, dente2=dente, lingua=m_pele('#a05058', nome='lingua'), sobr=m_pelo('#68626e', '#a8a2b0', '#dcd8e2', nome='sobr'), cilio=m_couro('#120a14', '#1c1220', '#2c2032', 'cilio'), cabelo=pelo, coque=pelo2, oculos=ou, brinco=ou, flor=m_pano('#e0609c', '#f48cc0', '#ffd0e6', trama=30, nome='flor'), miolo_flor=m_pano('#c88a1a', '#ffd040', '#fff0a0', nome='miolo'), camisa=ro, xale=xa, gola=ou, saia=ro, debrum=ou, sobre=es, cinto=m_couro('#5a3a14', '#a8742c', '#e8bc70', 'cinto'), solta_madeira=m_couro('#2c140c', '#6a3420', '#a86a44', 'madeira'), solta_estrela=m_aco('#9a6a1c', '#f0bc50', '#fff2b8', nome='estrela'), solta_ouro=ou); ol = m_olho(('#150a30', '#4a3488', '#8a74cc'), '#d8cec8')
    for n in 'ED': M.update({'olho' + n: ol, 'palp' + n: pele, 'manga' + n: ro, 'boca' + n: ou, 'nu' + n: pele, 'mao' + n: pele, 'bota' + n: m_couro('#1c100c', '#4a3020', '#8a6448', 'bota'), 'sola' + n: m_couro('#120c0a', '#2a1c14', '#5a4434', 'sola')})
    return M


# ---- para o exporta.py
COTA = dict(pele=2900, dente=130, dente2=130, lingua=40, sobr=300, cilio=120, cabelo=1900, coque=900, oculos=560, brinco=150, flor=260, miolo_flor=60, camisa=560, xale=760, gola=110, saia=1300, debrum=420, sobre=900, cinto=260, solta_madeira=110, solta_estrela=60, solta_ouro=420)
for _n in 'ED': COTA.update({'olho' + _n: 170, 'palp' + _n: 60, 'manga' + _n: 620, 'boca' + _n: 220, 'nu' + _n: 90, 'mao' + _n: 620, 'bota' + _n: 130, 'sola' + _n: 40})
PRONTA = {'olho' + n: (lambda l=l: calota(l)) for l, n in ((1, 'E'), (-1, 'D'))}; PRONTA.update(flor=lambda: flor(10, 5)[0], miolo_flor=lambda: flor(12, 7)[1]); EXTRA = {}; JUNTA = dict(dente=.0016, dente2=.0016, cabelo=.0036, coque=.0034, sobr=.0020); CORTA = dict(pele=lambda c: c.z < 1.41 or (c.z > 1.84) or (c.y > .10 and c.z > 1.60))
LIVRE = ('pele', 'dente', 'dente2', 'lingua', 'olhoE', 'olhoD', 'palpE', 'palpD', 'maoE', 'maoD', 'mangaE', 'mangaD', 'nuE', 'nuD'); DETALHE = dict(pele=2.9, sobr=2.0, cilio=1.4, olhoE=9, olhoD=9, cabelo=1.3, coque=1.2, oculos=1.6, flor=1.8, xale=1.1, sobre=.8, saia=.8, botaE=.4, botaD=.4, solaE=.3, solaD=.3, solta_madeira=.7)
GRUPO = {k: 'par_' + k[:-1] for k in COTA if k[-1] in 'ED'}; GRUPO.update(dente='boca', dente2='boca', lingua='boca', brinco='fios', gola='fios', debrum='fios', oculos='fios', miolo_flor='fios', bocaE='fios', bocaD='fios'); RAIO = dict(cinto=.010, pele=.006, boca=.004, par_olho=.003, par_palp=.003, sobr=.004, cilio=.002, cabelo=.007, coque=.008, fios=.004, flor=.006, camisa=.010, xale=.010, saia=.012, sobre=.012, solta_estrela=.008, solta_ouro=.006)
PALP = -1.30
def pose(fala=0.0, pisca=0.0, **k):
    s = dict(D=(-.452, 1.17, .262), rD=(-1.45, 0, 0), solto=dict(p=(-.43, 1.17, .345), r=(0, 0, 0)), E=(.33, 1.08, .24), rE=(-1.42, 0, -.55), queixo=(.21 * fala, 0, 0), palpD=(PALP * (1 - pisca), 0, 0), palpE=(PALP * (1 - pisca), 0, 0)); s.update(k); return s
BUSTO = dict(apelido='mestra-odete', x=-.077, z=1.48, alt=1.25, cima=2, lado=6, some=.16, pose=dict(D=(-.365, 1.17, .300), solto=dict(p=(-.345, 1.17, .385), r=(0, 0, 0)), E=(.26, 1.20, .30), cabeca=(-.01, .07, .02)), fora=(), f_mundo=1.15, exp=.10,
    luzes=[('AREA', (-.9, -1.6, 2.5), 26, '#fff0dc', .7), ('AREA', (1.1, .9, 2.0), 40, '#c89aff', .5), ('AREA', (-1.2, .9, 1.9), 28, '#ffd8a0', .5), ('AREA', (1.0, -1.7, 1.5), 9, '#ffe0f0', 1.2)], boca=(.462, .378, .708, .55), olhos=(.40, .293, .755, .375))


if __name__ == '__main__':
    limpa(); so = arg('so'); P = partes(so.split(',') if so else None); M = materiais(arg('pose') == 'busto'); K = ossos.matrizes(pose(float(arg('fala', '0')), float(arg('pisca', '0')), **(BUSTO['pose'] if arg('pose') == 'busto' else {}))) if arg('pose') != '0' else None; fora = (arg('fora') or '').split(',')
    for k, m in P.items():
        if k not in fora and (K is not None or not k.startswith('palp')): objeto(k, (ossos.posa(k, m[0], K), m[1], m[2]) if K is not None else m, M[k])
    print(sum(len(m[1]) for m in P.values()), 'faces'); c = (float(arg('cx', '0')), 0, float(arg('cy', '1.0'))); v = float(arg('vista', '2.25')); e = float(arg('luz', '1')) * (v / .5) ** 1.1
    luz('AREA', (-1.1, -1.9, c[2] + 1.2), c, 24 * e, '#fff0dc', .9); luz('AREA', (1.3, 1.2, c[2] + .7), c, 30 * e, '#c89aff', .7); luz('AREA', (-1.4, 1.2, c[2] + .3), c, 20 * e, '#ffd8a0', .7); luz('AREA', (1.5, -1.9, c[2]), c, 10 * e, '#ffe0f0', 1.6); w = bpy.data.worlds.new('m'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = cor('#5a5468'); w.node_tree.nodes['Background'].inputs[1].default_value = .8
    oficina.fotografa(arg('saida'), int(arg('w', '460')), int(arg('h', '820')), c, v, int(arg('am', '16')), float(arg('lado', '0')), float(arg('cima', '3')), 0.0, 'AgX')
