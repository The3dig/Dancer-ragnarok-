# Vigia Morvan, esculpido: o mesmo do jogo (capuz e armadura roxo-escuros, fio violeta, pedra no peito, barba grisalha, alabarda e lampião de luz roxa).
# python3 morvan.py --saida=x.png [--lado=20 --cima=4 --cy=1.0 --vista=2.2 --w=500 --h=900 --am=16] [--so=rosto,capuz] [--fora=solta_madeira,...]
import pickle, zlib, inspect
from cara import *
from barba import *
from roupa import *
import coisas
from ossos import matrizes, posa
CACHE = '/tmp/oficina/morvan'; os.makedirs(CACHE, exist_ok=True); GORDO = .10
FICHA = dict(rugas=.75, adunco=.8, magro=.15, corado=.55, caido=.5, brabo=.6, olho=.92)


def monta_rosto():
    V, m = cabeca(FICHA); G, P = olhos(); di, bx, li = dentes(); b, bg = barba_cheia(V); return {'pele': m, 'olhoE': G[0], 'olhoD': G[1], 'palpE': P[0], 'palpD': P[1], 'dente': di, 'dente2': bx, 'lingua': li, 'sobr': sobrancelhas(V, dict(brabo=.8, cheia=1.35)), 'barba': b, 'bigode': bg}
def monta_capuz(): return {'capuz': capuz()}
def monta_peito():
    V, m = couraca(GORDO); L = {'couraca': m}; bz = lambda x, h=.018, w=.10: h * math.exp(-(x / w) ** 2)
    a = np.linspace(0, 360, 60); L['fio'] = une([fio_tronco([(q, .984 - bz((q + 180) % 360 - 180, .020, 22)) for q in a[:-1]] + [(360, .984 - .020)], .0058, .013, 3, gordo=GORDO)] + [fio_tronco([(s * 6, 1.395), (s * 9, 1.33), (s * 22, 1.262), (s * 40, 1.225), (s * 62, 1.215)], .0042, .0150, 9, gordo=GORDO) for s in LADOS] + [fio_tronco([(s * 7, 1.235), (s * 20, 1.180), (s * 38, 1.150), (s * 62, 1.140)], .0036, .0150, 9, gordo=GORDO) for s in LADOS]); g = gola(); L['gola'] = g
    M = Barro((-.24, -.18, .94), (.24, .17, 1.46), .005); M.tubo([(0, .004, .94), (0, .004, 1.10), (0, .004, 1.28), (0, .004, 1.40), (0, .010, 1.45)], [.125, .125, .135, .105, .072], .03); M.tubo([(-.20, 0, 1.365), (0, 0, 1.385), (.20, 0, 1.365)], [.060, .080, .060], .03); L['miolo'] = M.malha(); pd, ga = coisas.cristal((0, T(0, 1.262, .018, gordo=GORDO)[1] - .004, 1.262)); L['pedra'], L['garra'] = pd, ga; return L
def monta_ombros():
    O = ombreiras(); L = {}
    for l, n in ((1, 'E'), (-1, 'D')): L['ombreira' + n] = une(O[l]); L['cotovelo' + n] = cotoveleira(l); L['braca' + n] = bracadeira(l); L['costas' + n] = une(costas_da_mao(l))
    return L
def monta_bracos(): return {k + n: f(l) for l, n in ((1, 'E'), (-1, 'D')) for k, f in (('manga', manga), ('mao', mao))}
def monta_faldas():
    """quatro lâminas em volta do quadril, com a ponta na frente; o cinto com fivela por cima"""
    L = []
    for k in range(4): z0, z1 = .990 - .042 * k, .990 - .042 * k - .056; P = faixa(-180, 180, lambda a: z0, lambda a: z1 - .012 * math.exp(-(a / 24) ** 2), .024, 12, 130, gordo=GORDO); P[:, :, :2] *= (1 + .055 * k + .045 * np.linspace(0, 1, 12)[:, None])[:, :, None]; L.append(chapa(P[:, :-1], .008, .0075, True))
    f1, f2 = fivela(.985, .040); return {'faldas': une(L), 'cinto': cinto(.985, .044, .030, gordo=GORDO), 'fivela': une([f1, f2])}
def monta_panos(): a, b = capa(); return {'saia': saia(.975, .36, (.176, .140), (.268, .222), .040, 2, 2.2), 'capa': a, 'forro': b}
def monta_pernas():
    L = {'pernas': pernas()}
    for l, n in ((1, 'E'), (-1, 'D')): b, s = botas(l); L['bota' + n], L['sola' + n] = b, s; L['greva' + n] = une(greva(l))
    return L
def monta_alabarda(): return {'solta_' + k: m for k, m in coisas.alabarda().items()}
def monta_lampiao(): return {'soltb_' + k: m for k, m in coisas.lampiao().items()}
GRUPOS = [monta_rosto, monta_capuz, monta_peito, monta_ombros, monta_bracos, monta_faldas, monta_panos, monta_pernas, monta_alabarda, monta_lampiao]
def partes(so=None):
    """as malhas de cada grupo, guardadas em disco: só refaz o grupo cujo código mudou"""
    R = {}; base = ''.join(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), a)).read() for a in ('barro.py',))
    for g in GRUPOS:
        n = g.__name__[6:]
        if so and n not in so: continue
        ex = {'rosto': ('cara.py', 'barba.py'), 'alabarda': ('coisas.py',), 'lampiao': ('coisas.py',)}.get(n, ()); t = base + inspect.getsource(g) + ''.join(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), a)).read() for a in ex)
        if n not in ('rosto', 'alabarda', 'lampiao'): t += ''.join(inspect.getsource(globals()[f]) for f in {'capuz': ['capuz', 'onda'], 'peito': ['couraca', 'gola', 'T', 'fio_tronco'], 'ombros': ['ombreiras', 'cotoveleira', 'bracadeira', 'costas_da_mao', 'concha'], 'bracos': ['manga', 'mao'], 'faldas': ['faixa', 'cinto', 'fivela', 'T'], 'panos': ['capa', 'saia', 'pano_', 'onda'], 'pernas': ['pernas', 'botas', 'greva']}[n])
        q = f'{CACHE}/{n}-{zlib.crc32(t.encode()):08x}.pkl'
        if not os.path.exists(q): m = g(); pickle.dump({k: (np.asarray(x[0], F), np.asarray(x[1]), x[2] if len(x) > 2 else {}) for k, x in m.items()}, open(q + str(os.getpid()), 'wb')); os.replace(q + str(os.getpid()), q)
        R.update(pickle.load(open(q, 'rb')))
    return R


def materiais(busto=False):
    ac = dict(gravado=('#5a3a94', '#a884e6'), risco=.45); aco = m_aco('#25222f', '#4e4960', '#b8b2d2', **ac); fio = m_aco('#4a3078', '#8460c0', '#d8c0ff', nome='fio'); pa = m_pano('#110d1c', '#28203c', '#584a7c', borda=('#6a4aa6', 'borda', '#8f6ad0')); pd = m_pano('#110d1c', '#231c34', '#463a62', nome='pano2'); co = m_couro('#120e14', '#2a2028', '#6a5464'); pelo = m_pelo('#322e36', '#9a929a', '#d4ccd0'); dente = m_osso(); olho = m_olho(luz_=.14 if busto else .55)
    M = dict(pele=m_pele('#c6a898', viva='#b06456', velho=.30), dente=dente, dente2=dente, lingua=m_pele('#a05058', nome='lingua'), sobr=m_pelo('#1a181e', '#403a46', '#7a7480', nome='sobr'), barba=pelo, bigode=pelo, capuz=pa, saia=pa, capa=pa, forro=m_pano('#2c1650', '#4e2c82', '#8a5cd0', nome='forro'), couraca=aco, gola=aco, faldas=aco, fio=fio, garra=fio, fivela=fio, miolo=pd, pernas=pd, cinto=co, pedra=m_luz('#8a3cff', .55 if busto else 2.2, '#5a1ec0', 'pedra'), solta_madeira=m_couro('#1c1210', '#46301f', '#8a6a48', 'madeira'), solta_ferro=m_aco('#2a2832', '#6c6a7a', '#e8e6f4', gravado=('#9a98aa', '#e4e2f0'), nome='ferro'), solta_cravo=fio, solta_couro=co, soltb_latao=m_aco('#3a2418', '#8a6234', '#ffd88a', nome='latao'), soltb_chama=m_luz('#a050ff', 14, '#a050ff', 'chama'), soltb_vidro=m_vidro(1.5 if busto else 3.0))
    for n in 'ED': M.update({'olho' + n: olho, 'palp' + n: M['pele'], 'ombreira' + n: aco, 'cotovelo' + n: aco, 'braca' + n: aco, 'costas' + n: aco, 'greva' + n: aco, 'manga' + n: pd, 'mao' + n: co, 'bota' + n: co, 'sola' + n: co})
    return M
def m_vidro(f):
    """o vidro do lampião com a chama atrás: claro no meio, roxo nas pontas"""
    m = Material('vidro'); z = m.no('SeparateXYZ', {'Vector': lugar(m)}).outputs[2]; q = m.conta('ABSOLUTE', m.conta('SUBTRACT', z, .990)); c = m.mistura(m.faixa(q, .062, .012), cor('#5a18b8'), cor('#b468ff')); c = m.mistura(m.faixa(q, .030, .002, 0, .8), c, cor('#ecd0ff')); return m.liga(m.no('BsdfPrincipled', {'Base Color': cor('#5a18b8'), 'Roughness': .15, 'Emission Color': c, 'Emission Strength': f}).outputs[0])


# ---- para o exporta.py: triângulos de cada peça, quem ganha mais textura, quem é assado junto e o que vira uma pele só
COTA = dict(pele=2700, dente=150, dente2=150, lingua=40, sobr=420, barba=1700, bigode=520, capuz=1700, couraca=900, fio=640, gola=130, miolo=420, pedra=10, garra=130, faldas=620, cinto=130, fivela=130, saia=1000, capa=620, forro=420, pernas=300, solta_madeira=110, solta_ferro=760, solta_cravo=0, solta_couro=420, soltb_latao=1050, soltb_chama=0, soltb_vidro=120)
for _n in 'ED': COTA.update({'olho' + _n: 170, 'palp' + _n: 60, 'ombreira' + _n: 420, 'cotovelo' + _n: 90, 'braca' + _n: 170, 'costas' + _n: 130, 'greva' + _n: 200, 'manga' + _n: 420, 'mao' + _n: 620, 'bota' + _n: 330, 'sola' + _n: 60})
EXTRA = dict(solta_ferro=['solta_cravo']); JUNTA = dict(dente=.0016, dente2=.0016, barba=.0032, bigode=.0022, sobr=.0020); CORTA = dict(pernas=lambda c: c.z > .62, pele=lambda c: c.z < 1.43 or c.z > 1.84 or (c.y > .085), barba=lambda c: False)
PRONTA = {'olho' + L: (lambda l=l: calota(l)) for l, L in ((1, 'E'), (-1, 'D'))}; PRONTA.update({'soltb_' + k: (lambda k=k: coisas.lampiao(det=.3)[k]) for k in ('latao', 'vidro')}); LIVRE = ('pele', 'dente', 'dente2', 'lingua', 'olhoE', 'olhoD', 'palpE', 'palpD'); DETALHE = dict(pele=2.9, sobr=2.0, barba=1.6, bigode=2.0, olhoE=9, olhoD=9, dente=1.2, dente2=1.2, capuz=1.1, couraca=1.2, pedra=1.4, pernas=.5, miolo=.5, forro=.6, capa=.7, solta_madeira=.7, soltb_vidro=.6, soltb_chama=.6, solaE=.4, solaD=.4)
GRUPO = {k: 'par_' + k[:-1] for k in COTA if k[-1] in 'ED'}; GRUPO.update(dente='boca', dente2='boca', lingua='boca', fio='fios', garra='fios', fivela='fios', solta_madeira='solta1', soltb_vidro='solta1', solaE='par_sola', solaD='par_sola'); RAIO = dict(pele=.006, boca=.004, par_olho=.003, par_palp=.003, sobr=.003, barba=.005, bigode=.0035, pedra=.004, fios=.004, solta_ferro=.012)
PALP = -1.30      # pálpebra aberta (0 = fechada)
def pose(fala=0.0, pisca=0.0, **k):
    """a pose de vigia, como no jogo: alabarda na mão direita, lampião na esquerda"""
    s = dict(D=(-.452, 1.17, .262), rD=(-1.45, 0, 0), solto=dict(p=(-.43, 1.17, .345), r=(0, 0, 0)), E=(.37, 1.10, .20), rE=(-1.25, -1.45, 0), solto2=dict(p=(.37, 1.060, .285), r=(0, 0, 0)), queixo=(.30 * fala, 0, 0), palpD=(PALP * (1 - pisca), 0, 0), palpE=(PALP * (1 - pisca), 0, 0)); s.update(k); return s

# ---- para o busto.py: a figura da conversa. 'luzes' = (tipo, lugar, força, cor, tamanho); boca e olhos = o pedaço que muda (0 a 1, do canto de cima)
BUSTO = dict(apelido='vigia-morvan', x=.015, z=1.50, alt=1.13, cima=2, lado=-9, some=.17, pose=dict(E=(.245, 1.345, .32), solto2=dict(p=(.240, 1.305, .405), r=(0, .3, .05)), cabeca=(.02, -.10, 0)), fora=('solta_madeira', 'solta_ferro', 'solta_cravo', 'solta_couro'), f_mundo=1.25, exp=.30,
    luzes=[('AREA', (-.9, -1.5, 2.5), 26, '#ffe6c8', .6), ('AREA', (1.1, .9, 2.0), 40, '#9a7aff', .5), ('AREA', (-1.2, .9, 1.8), 26, '#8a9cff', .5), ('AREA', (1.0, -1.6, 1.5), 7, '#c8c0ff', 1.2), ('POINT', (.235, -.52, 1.10), 1.5, '#b070ff', .05)],
    boca=(.28, .36, .66, .68), olhos=(.34, .26, .62, .37))


if __name__ == '__main__':
    limpa(); so = arg('so'); P = partes(so.split(',') if so else None); M = materiais(); K = matrizes(pose(float(arg('fala', '0')), float(arg('pisca', '0')))) if arg('pose', '1') == '1' else None; fora = (arg('fora') or '').split(',')
    for k, m in P.items():
        if k not in fora and (K is not None or not k.startswith('palp')): objeto(k, (posa(k, m[0], K), m[1], m[2]) if K is not None else m, M[k])
    print(sum(len(m[1]) for m in P.values()), 'faces'); c = (0, 0, float(arg('cy', '1.0'))); v = float(arg('vista', '2.25')); e = float(arg('luz', '1')) * (v / .5) ** 1.1
    luz('AREA', (-1.1, -1.9, c[2] + 1.2), c, 24 * e, '#ffe6c8', .9); luz('AREA', (1.3, 1.2, c[2] + .7), c, 34 * e, '#9a7aff', .7); luz('AREA', (-1.4, 1.2, c[2] + .3), c, 20 * e, '#a8c0ff', .7); luz('AREA', (1.5, -1.9, c[2]), c, 9 * e, '#c8d0ff', 1.6); w = bpy.data.worlds.new('m'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = cor('#46425e'); w.node_tree.nodes['Background'].inputs[1].default_value = .7
    oficina.fotografa(arg('saida'), int(arg('w', '460')), int(arg('h', '820')), c, v, int(arg('am', '16')), float(arg('lado', '0')), float(arg('cima', '3')), 0.0, 'AgX')
