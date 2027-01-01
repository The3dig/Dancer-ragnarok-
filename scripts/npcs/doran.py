# Ferreiro Doran, esculpido: o mesmo do jogo (baixo e largo, careca com testeira de couro, barba ruiva com anel, avental de couro, martelo e tenaz).
# As peças nascem no corpo padrão e CORPO as leva para os ossos dele (3d/ferraria.js). Uso igual ao do morvan.py.
import zlib
import morvan
from cara import *
from barba import *
from roupa import *
import ossos
from ossos import matrizes, posa
CACHE = '/tmp/oficina/doran'; os.makedirs(CACHE, exist_ok=True); GORDO = .55
FICHA = dict(rugas=.40, vinco=0, nariz=1.30, batata=1.0, adunco=0, magro=0, corado=1.0, bochecha=1.0, brabo=.15, olho=1.05, queixo=1.05, orelha=1, labio=1.1)
OSSOS = [['corpo', -1, 0, 0, 0], ['quadril', 0, 0, .62, 0], ['peito', 1, 0, .84, 0], ['cabeca', 2, 0, 1.3, .02], ['bracoD', 2, -.4, 1.2, 0], ['anteD', 4, -.5, .93, 0], ['maoD', 5, -.53, .67, .03], ['bracoE', 2, .4, 1.2, 0], ['anteE', 7, .5, .93, 0], ['maoE', 8, .53, .67, .03], ['pernaD', 1, -.17, .56, 0], ['peD', 10, -.18, .3, 0], ['pernaE', 1, .17, .56, 0], ['peE', 12, .18, .3, 0]]
_de = dict(corpo=('corpo', (1, 1, 1)), quadril=('quadril', (2.15, 2.15, 1.22)), peito=('peito', (2.0, 2.15, 1.05)), cabeca=('cabeca', (2.15, 2.0, 1.85)), saia=('quadril', (2.15, 2.15, 1.0)), capa=('peito', (1, 1, 1)), solto=('corpo', (1, 1, 1)), solto2=('corpo', (1, 1, 1)))
for _l in 'DE': _de.update({'braco' + _l: ('braco' + _l, (2.25, 2.25, 1)), 'ante' + _l: ('ante' + _l, (2.1, 2.1, 1)), 'mao' + _l: ('mao' + _l, (1.9, 1.9, 1.9)), 'perna' + _l: ('perna' + _l, (1.75, 1.85, .67)), 'canela' + _l: ('pe' + _l, (2, 2, .64))})
CORPO = ossos.Corpo(OSSOS, _de)
for _l in 'DE': CORPO.estica('braco' + _l, 'ante' + _l).estica('ante' + _l, 'mao' + _l)
DIRETO = ('bota', 'sola', 'cano', 'naD', 'naE')      # já nascem nas medidas dele


def monta_rosto():
    V, m = cabeca(FICHA); G, P = olhos(); di, bx, li = dentes(); b, bg = barba_cheia(V, .165, 5); L = {'pele': m, 'olhoE': G[0], 'olhoD': G[1], 'palpE': P[0], 'palpD': P[1], 'dente': di, 'dente2': bx, 'lingua': li, 'sobr': sobrancelhas(V, dict(brabo=.35, cheia=1.55, sobe=.36)), 'barba': b, 'bigode': bg}
    rs = np.random.RandomState(8); C = []      # o cabelo: só dos lados e atrás, da testeira à nuca; uma base colada na cabeça e as mechas por cima
    M = Barro((-.17, -.06, 1.56), (.17, .20, 1.78), .0030); X, Y, Z = M.grade(); q = V.ler(np.stack([X, Y, Z], -1).reshape(-1, 3)).reshape(M.n); an = np.degrees(np.arctan2(np.abs(X), -(Y - .02))); M.D = np.maximum(np.maximum(q - .0075, (82 - an) * .002), np.maximum(Z - 1.757, np.interp(an, [80, 108, 180], [1.700, 1.640, 1.585]) - Z)); M.D = np.maximum(M.D, np.abs(X) - .1190).astype(F); v, f, _ = M.malha(); C.append((v, f, {'fio': (.35 + .3 * np.sin(np.arctan2(v[:, 0], v[:, 1]) * 90)).astype(F), 'comp': np.full(len(v), .5, F), 'tom': np.full(len(v), .35, F)}))
    for k, z in enumerate((1.640, 1.668, 1.697, 1.725, 1.750)):
        for a in np.arange(80, 280.1, 8.2) + (4 if k % 2 else 0):
            b_ = min(a, 360 - a)
            if b_ < 104 and z < 1.72 or b_ < 128 and z < 1.66: continue
            a += rs.uniform(-2.5, 2.5); p = V.pele(a, z, (0, .02), .26); n = p - np.array((0, .02, z)); n /= np.linalg.norm(n); d = np.array((-n[0] * .30 + rs.uniform(-.18, .18), .04 - n[1] * .30, -1.0)); d /= np.linalg.norm(d); c = rs.uniform(.070, .100) * (.75 if b_ < 112 else 1); C.append(mecha([p - n * .002 + (0, 0, .006), p + n * .0100 + d * c * .30, p + n * .0110 + d * c * .70, p + n * .0070 + d * c], .0128 * rs.uniform(.8, 1.2), .0058, n, 400 + len(C), 18, 14, 4, .30, .75, .4))
    L['cabelo'] = une(C); az = np.linspace(0, 360, 72, endpoint=False); R = []      # a testeira segue a forma da cabeça
    for z in np.linspace(1.800, 1.760, 7): R.append([V.pele(q, z, (0, .02), .26) + V.normal(V.pele(q, z, (0, .02), .26)) * .0060 for q in az])
    L['testeira'] = pano_(np.array(R, F), .008, True); L['cravo'] = une([globo(V.pele(q, 1.780, (0, .02), .26) + V.normal(V.pele(q, 1.780, (0, .02), .26)) * .0105, .0085, 14, 10)[:2] + ({},) for q in (-56, -28, 0, 28, 56)])
    cai = lambda v: (lambda w: (w.__setitem__((slice(None), 1), w[:, 1] - .078 * np.clip((1.505 - w[:, 2]) / .15, 0, 1.25) ** 1.25), w)[1])(np.array(v[0], F)); b = (cai(b), b[1], b[2])      # a barba passa por cima do avental
    zb = float(b[0][:, 2].min()); y = float(b[0][b[0][:, 2] < zb + .03][:, 1].mean()); za = zb + .016; L['barba'] = une([b] + [mecha([(x, y + .004, zb + .060), (x * 1.5, y - .004, za + .010), (x * .8, y - .003, za), (x * 2.4, y - .010, za - .026), (x * 1.2, y - .006, za - .056)], .0135, .0120, (x * 20, -1, 0), 90 + k, 24, 14, 4, .24, .8, .5) for k, x in enumerate((-.007, .007, 0))]); L['anel'] = torno([(.0165, -.010), (.0225, -.0085), (.0240, 0), (.0225, .0085), (.0165, .010)], 30, (0, y - .002, za)); return L
def monta_corpo():
    L = {'camisa': tronco_pano(GORDO, ruga=.0045, z0=.905)}; L['gola'] = no_tronco([(1.470, -168, 168), (1.440, -160, 160), (1.405, -156, 156)], .012, 0, .008, n=8, m=90); L['peitilho'] = no_tronco([(1.345, -34, 34), (1.25, -40, 40), (1.10, -58, 58), (1.000, -70, 70)], .020, GORDO, .010)
    L['alca'] = une([tira_no_tronco([(s * 27, 1.315), (s * 30, 1.385), (s * 55, 1.437), (s * 100, 1.436), (s * 140, 1.36), (s * 166, 1.20), (s * 192, 1.03)], .017, .024, GORDO * .6, .008) for s in LADOS]); L['rebite'] = une([globo(T(s * 27, 1.318, .047, gordo=GORDO), (.0195, .0120, .0195), 18, 12)[:2] + ({},) for s in LADOS])
    L['cinto'] = cinto(1.030, .058, .034, .011, gordo=GORDO); y = T(0, 1.030, .050, gordo=GORDO)[1]; h, w, r = .034, .040, .0068; L['fivela'] = une([cano([(-w, y + .004, 1.030 - h), (-w, y, 1.030), (-w, y + .004, 1.030 + h), (0, y - .002, 1.030 + h), (w, y + .004, 1.030 + h), (w, y, 1.030), (w, y + .004, 1.030 - h), (0, y - .002, 1.030 - h), (-w, y + .004, 1.030 - h)], [r, r], 9, 4), cano([(0, y - .002, 1.030 + h), (0, y - .009, 1.030)], [r * .8, r * .7], 8, 3)])
    a = np.radians(np.linspace(-76, 76, 90))[None]; t = np.linspace(0, 1, 46)[:, None]; o = onda(a * 5.5 + .4 * t, 6, 4) * (.004 + .016 * t); rx, ry = .176 + .030 * t, .186 + .050 * np.sin(t * 1.9) + .012 * t; P = np.stack([np.sin(a) * (rx + o), -np.cos(a) * (ry + o) + .004 + .03 * t * np.abs(np.sin(a)), 1.030 - .66 * t + 0 * a], -1); L['avental'] = pano_(P.astype(F), .010)      # a parte de baixo cai da barriga e faz dobras
    i, j = slice(13, 26), slice(33, 57); q = P[i, j].copy(); q[:, :, 1] -= .014; L['bolso'] = pano_(q.astype(F), .010); L['pernas'] = pernas((.098, .084, .072), quad=(.172, .158, .100)); return L
def monta_bracos():
    L = {}
    for l, n in ((1, 'E'), (-1, 'D')):
        v, f, _ = manga(l, (.068, .062, .056, .05, .045), 3, dobra=.0060); V = Barro((min(0, l * .36), -.10, 1.05), (max(0, l * .36), .10, 1.48), .0032); A, B = OMBRO * (l, 1, 1), COTOV * (l, 1, 1); V.tubo([A + (-l * .035, 0, .020), A + (l * .010, 0, -.030), (A + B) / 2 + (l * .004, 0, 0), B + (-l * .002, 0, .006)], [.060, .068, .065, .057], .012); X, Y, Z = V.grade(); g = np.arctan2(Y, X - l * .24); V.soma(-.0055 * np.abs(np.sin(Z * 70 + 1.8 * np.sin(g * 2 + l) + 3 * V.ruido(.09, 3, 2))) ** 2.1 + .0014 * V.ruido(.03, 5, 3)); V.D = np.maximum(V.D, 1.118 - Z).astype(F); L['manga' + n] = V.malha()
        V = Barro(B - (.10, .10, .045), B + (.10, .10, .045), .0028); [V.tubo([B + np.array((math.cos(a) * .050 + l * .002 * k, math.sin(a) * .050, .004 + .019 * k)) for a in np.linspace(0, 2 * PI, 25)], [.0155, .0155], .006, 1) for k in (-1, 0, 1)]; V.soma(.0016 * V.ruido(.025, 4, 3)); L['barra' + n] = V.malha()      # a manga arregaçada
        C = PUNHO * (l, 1, 1); V = Barro(np.minimum(B, C) - .12, np.maximum(B, C) + (.09, .09, .06), .0026); D = B + (C - B) * .30; V.tubo([B + (0, 0, .03), B, D + (l * .004, .004, 0), B + (C - B) * .68, C, C + (C - B) * .10], [.046, .047, .0535, .043, .030, .024], .012); V.bola(D + (l * .020, -.012, .004), (.026, .030, .060), .03); V.bola(B + (l * .006, .030, -.006), (.022, .020, .026), .02); V.soma(.0010 * V.ruido(.022, 6, 3) - .0003 * np.abs(np.sin(V.grade()[1] * 210 + 5 * V.ruido(.05, 3, 2))) ** 6); v, f, _ = V.malha(); n0 = np.zeros(len(v), F); L['nu' + n] = (v, f, {'viva': (.35 * np.exp(-((v - B) ** 2).sum(1) / .0012)).astype(F), 'olheira': n0, 'labio': n0, 'oco': n0})
        L['braca' + n] = bracadeira(l, .985, .900, .050, .046, .009, .007); L['mao' + n] = mao_no_cabo(l, gordo=1.12, cano_=True)
    return L
def monta_botas():
    L = {}
    for l, n in ((1, 'E'), (-1, 'D')):
        x = l * .185; V = Barro((x - .19, -.36, -.01), (x + .19, .20, .42), .0058); V.tubo([(l * .178, .0, .36), (l * .182, .0, .24), (x, .004, .13)], [.150, .142, .120], .03); V.bola((x, .030, .075), (.118, .125, .085), .05); V.bola((x + l * .006, -.110, .066), (.122, .165, .072), .05); V.bola((x + l * .006, -.190, .066), (.108, .100, .064), .03); X, Y, Z = V.grade(); V.soma(-.0085 * np.abs(np.sin(Z * 52 + Y * 20 + 2 * V.ruido(.14, 2, 2))) ** 2.3 * np.exp(-((Z - .165) / .060) ** 2) + .0022 * V.ruido(.05, 3, 3)); V.D = np.maximum(V.D, np.maximum(.022 - Z, Z - .345)).astype(F); L['bota' + n] = V.malha()
        S_ = Barro((x - .20, -.36, -.01), (x + .20, .20, .07), .0055); S_.bola((x + l * .006, -.125, .016), (.138, .185, .050), .03); S_.bola((x, .050, .016), (.126, .132, .050), .03); z = S_.grade()[2]; S_.D = np.maximum(S_.D, np.maximum(-z, z - .036)).astype(F); L['sola' + n] = S_.malha()
        W = Barro((l * .18 - .22, -.20, .26), (l * .18 + .22, .20, .40), .0055); W.tubo([(l * .179, 0, .300), (l * .179, 0, .355)], [.166, .170], .0); W.soma(.0035 * W.ruido(.06, 4, 3) + .004 * np.sin(np.arctan2(W.grade()[1], W.grade()[0] - l * .18) * 7)); z = W.grade()[2]; W.D = np.maximum(W.D, np.maximum(.288 - z, z - .352)).astype(F); L['cano' + n] = W.malha()      # o canhão dobrado
    return L
def monta_ferramentas():
    L = {}; x, y = -.53, -.045; V = Barro((x - .05, y - .05, .08), (x + .05, y + .05, .78), .0042); V.cone((x, y, .115), (x, y, .755), .0225, .0270, 0); V.bola((x, y, .752), (.031, .031, .020), .012); X, Y, Z = V.grade(); V.soma(.0012 * np.sin(np.arctan2(Y - y, X - x) * 5 + Z * 14 + 3 * V.ruido(.07, 2, 2)) + .0010 * V.ruido(.02, 3, 2)); L['naD_cabo'] = V.malha()
    V = Barro((x - .11, y - .26, .085), (x + .11, y + .20, .255), .0034); V.caixa((x, y, .170), (.054, .082, .054), .014, .004); V.cone((x, y - .078, .170), (x, y - .108, .170), .052, .046, .006); V.cone((x, y - .105, .170), (x, y - .165, .170), .066, .068, .004); V.soma(0 * V.grade()[0]); q = V.grade(); V.D = np.maximum(V.D, -(y - .158 - q[1]) * 1.0 - 9).astype(F); V.D = np.minimum(V.D, np.maximum(np.maximum(np.abs(q[0] - x) - .050 * np.clip(1 - (q[1] - y - .07) / .16, .55, 1), np.abs(q[2] - .170) - .052 * np.clip(1 - (q[1] - y - .07) / .125, .06, 1)), np.maximum(y + .05 - q[1], q[1] - y - .170))).astype(F); V.soma(.0012 * V.ruido(.03, 5, 3)); v, f, _ = V.malha(); ga = ((v[:, 1] < y - .150) | (v[:, 1] > y + .140)).astype(F); L['naD_ferro'] = (v, f, {'grava': ga * 0, 'comp': ga})
    L['naD_aro'] = une([torno([(.030, z), (.037, z + .003), (.038, z + .012), (.037, z + .021), (.030, z + .024)], 28, (x, y, 0)) for z in (.226, .262)]); xe, ye = .53, -.045; L['naE_ferro'] = une([cano([(xe + s * .037, ye + .005, .700), (xe + s * .034, ye, .500), (xe - s * .004, ye + s * .010, .330), (xe + s * .036, ye, .210), (xe + s * .013, ye, .105)], [.0150, .0145, .0165, .0150, .0110], 10, 9) for s in LADOS] + [globo((xe, ye - .016, .330), (.024, .012, .024), 18, 12)[:2] + ({},)]); return L
GRUPOS = [monta_rosto, monta_corpo, monta_bracos, monta_botas, monta_ferramentas]
def partes(so=None):
    import pickle; R = {}; aqui = os.path.dirname(os.path.abspath(__file__)); t0 = ''.join(open(os.path.join(aqui, a)).read() for a in ('barro.py', 'cara.py', 'barba.py', 'roupa.py'))
    import inspect
    for g in GRUPOS:
        n = g.__name__[6:]
        if so and n not in so: continue
        dep = {'rosto': ('barro.py', 'cara.py', 'barba.py'), 'botas': ('barro.py',), 'ferramentas': ('barro.py',)}.get(n, ('barro.py', 'roupa.py')); t = inspect.getsource(g) + repr((FICHA, GORDO)) + ''.join(open(os.path.join(aqui, a)).read() for a in dep); q = f'{CACHE}/{n}-{zlib.crc32(t.encode()):08x}.pkl'
        if not os.path.exists(q): m = g(); pickle.dump({k: (np.asarray(x[0], F), np.asarray(x[1]), x[2] if len(x) > 2 else {}) for k, x in m.items()}, open(q + str(os.getpid()), 'wb')); os.replace(q + str(os.getpid()), q)
        R.update(pickle.load(open(q, 'rb')))
    return {k: (CORPO.leva(k, v, k.startswith(DIRETO)), f, a) for k, (v, f, a) in R.items()}


def materiais(busto=False):
    pele = m_pele('#a8613a', viva='#a03418', funda='#683a2c', labio='#984a38'); pelo = m_pelo('#5e1c04', '#c0521a', '#cc6424'); cam = m_pano('#84745a', '#c8b68e', '#e6d8b8', trama=300); av = m_couro('#4c150c', '#963420', '#cc8054', 'avental'); cz = m_couro('#20120c', '#4a2c1a', '#946a44', 'escuro'); ca = m_pano('#221812', '#463628', '#6e5a44', nome='calca'); bo = m_couro('#120c0a', '#2e221a', '#6a5440', 'bota'); la = m_aco('#4a2e0c', '#b8842c', '#ffe49a', nome='latao') if busto else m_aco('#3a2208', '#94641c', '#dcae58', nome='latao'); fe = m_aco('#2e3038', '#8a8e98', '#f2f4fa', nome='ferro'); dente = m_osso()
    M = dict(pele=pele, dente=dente, dente2=dente, lingua=m_pele('#a05058', nome='lingua'), sobr=m_pelo('#5a1c04', '#b04a14', '#e07a30', nome='sobr'), barba=pelo, bigode=m_pelo('#7a2a08', '#d4662a', '#f8a860', nome='bigode'), cabelo=pelo, testeira=cz, cravo=la, anel=la, camisa=cam, gola=cam, peitilho=av, alca=cz, rebite=la, cinto=cz, fivela=la, avental=av, bolso=cz, pernas=ca, naD_cabo=m_couro('#3a2412', '#9a7040', '#d8b078', 'madeira'), naD_ferro=fe, naD_aro=la, naE_ferro=m_aco('#22242a', '#5a5e68', '#aab0ba', nome='tenaz')); ol = m_olho(('#0e0502', '#4a2814', '#8a5630'), '#d2c6be')
    for n in 'ED': M.update({'olho' + n: ol, 'palp' + n: pele, 'manga' + n: cam, 'barra' + n: cam, 'nu' + n: pele, 'braca' + n: cz, 'mao' + n: cz, 'bota' + n: bo, 'sola' + n: bo, 'cano' + n: cz})
    return M


# ---- para o exporta.py
ZC = float(CORPO.leva('cinto', np.array([(0, -.1, 1.030)], F))[0, 2])      # a altura do cinto nas medidas dele
ZP = float(CORPO.leva('nuE', np.array([PUNHO + (0, 0, .040)], F))[0, 2])      # daqui para baixo o braço está dentro da luva
COTA = dict(pele=3000, dente=150, dente2=150, lingua=40, sobr=900, barba=2300, bigode=520, cabelo=1000, testeira=190, cravo=150, anel=110, camisa=900, gola=200, peitilho=260, alca=330, rebite=120, cinto=230, fivela=150, avental=420, bolso=90, pernas=900, naD_cabo=100, naD_ferro=260, naD_aro=130, naE_ferro=340)
for _n in 'ED': COTA.update({'olho' + _n: 170, 'palp' + _n: 60, 'manga' + _n: 330, 'barra' + _n: 220, 'nu' + _n: 300, 'braca' + _n: 120, 'mao' + _n: 620, 'bota' + _n: 380, 'sola' + _n: 60, 'cano' + _n: 130})
def _bolinhas(k, n): v = partes()[k][0].reshape(n, -1, 3); return une([globo(q.mean(0), (q.max(0) - q.min(0)) / 2, 9, 6)[:2] + ({},) for q in v])      # cravo e botão leves, redondos de verdade
PRONTA = {'olho' + n: (lambda l=l, n=n: (CORPO.leva('olho' + n, calota(l)[0]),) + calota(l)[1:]) for l, n in ((1, 'E'), (-1, 'D'))}; PRONTA.update(cravo=lambda: _bolinhas('cravo', 5), rebite=lambda: _bolinhas('rebite', 2)); EXTRA = {}; FOLGA = ('barba', 'anel'); SEM_SOMBRA = dict(alca=('camisa', 'gola'), avental=('camisa',), peitilho=('camisa',)); JUNTA = dict(dente=.0032, dente2=.0032, barba=.0060, bigode=.0044, sobr=.0030, cabelo=.0056); CORTA = dict(pele=lambda c: c.z < 1.20, camisa=lambda c: c.z < ZC and c.y < -.10, nuE=lambda c: c.z < ZP, nuD=lambda c: c.z < ZP)
LIVRE = ('pele', 'nuE', 'nuD', 'maoE', 'maoD', 'dente', 'dente2', 'lingua', 'olhoE', 'olhoD', 'palpE', 'palpD'); DETALHE = dict(pele=2.0, sobr=1.6, barba=1.3, bigode=1.6, olhoE=5, olhoD=5, cabelo=.8, testeira=1.3, pernas=.9, naD_cabo=.8, solaE=.4, solaD=.4, avental=1.0, peitilho=1.2, fivela=1.3)
GRUPO = {k: 'par_' + k[:-1] for k in COTA if k[-1] in 'ED'}; GRUPO.update(dente='boca', dente2='boca', lingua='boca', cravo='fios', anel='barba', rebite='fios', fivela='fios'); RAIO = dict(pele=.012, boca=.008, par_olho=.006, par_palp=.006, sobr=.014, barba=.018, bigode=.013, cabelo=.012, fios=.008, cinto=.022, pernas=.020, camisa=.014, par_manga=.014, par_bota=.014, alca=.014, naD_ferro=.010, naE_ferro=.006, par_nu=.008)
PALP = -1.30
def pose(fala=0.0, pisca=0.0, **k): s = dict(queixo=(.25 * fala, 0, 0), palpD=(PALP * (1 - pisca), 0, 0), palpE=(PALP * (1 - pisca), 0, 0)); s.update(k); return s
# o martelo no ombro, como ele descansa na forja
BUSTO = dict(apelido='ferreiro-doran', x=-.060, z=1.37, alt=1.58, cima=2, lado=8, some=.15, pose=dict(peito=(-.04, 0, 0), cabeca=(-.02, .06, 0), bracoD=(-.55, 0, -.06), anteD=(-2.1, 0, 0), maoD=(-.75, 0, 0), bracoE=(.05, 0, .14), anteE=(-.45, 0, 0)), fora=(), f_mundo=1.1, exp=.15,
    luzes=[('AREA', (-1.1, -1.9, 2.5), 42, '#ffe2bc', .8), ('AREA', (1.4, 1.1, 2.1), 60, '#ff9a4a', .7), ('AREA', (-1.5, 1.1, 1.9), 34, '#8aa0ff', .7), ('AREA', (1.3, -2.0, 1.2), 14, '#ffb070', 1.5)], boca=(.28, .36, .72, .84), olhos=(.33, .26, .67, .38))


if __name__ == '__main__':
    limpa(); so = arg('so'); P = partes(so.split(',') if so else None); M = materiais(); K = matrizes(pose(float(arg('fala', '0')), **(BUSTO['pose'] if arg('pose') == 'busto' else dict(peito=(.22, 0, 0), cabeca=(.38, .28, 0), barba=(-.40, -.21, 0), bracoE=(-.2, 0, .05), anteE=(-.5, 0, 0)) if arg('pose') == 'triste' else {})), CORPO); fora = (arg('fora') or '').split(',')
    for k, m in P.items():
        if k not in fora: objeto(k, (posa(k, m[0], K, CORPO), m[1], m[2]), M[k])
    print({k: len(m[1]) for k, m in P.items()}); c = (0, 0, float(arg('cy', '1.0'))); v = float(arg('vista', '2.25')); e = float(arg('luz', '1')) * (v / .5) ** 1.1
    luz('AREA', (-1.1, -1.9, c[2] + 1.2), c, 24 * e, '#ffe6c8', .9); luz('AREA', (1.3, 1.2, c[2] + .7), c, 30 * e, '#ff9a4a', .7); luz('AREA', (-1.4, 1.2, c[2] + .3), c, 20 * e, '#a8c0ff', .7); luz('AREA', (1.5, -1.9, c[2]), c, 9 * e, '#ffd0a0', 1.6); w = bpy.data.worlds.new('m'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = cor('#4a4650'); w.node_tree.nodes['Background'].inputs[1].default_value = .7
    oficina.fotografa(arg('saida'), int(arg('w', '460')), int(arg('h', '820')), c, v, int(arg('am', '16')), float(arg('lado', '0')), float(arg('cima', '3')), 0.0, 'AgX')
