# Quinta parte (31/12): os brasões dos anúncios (3d/arte/icones/an_*) e os sinais que ainda eram emoji nas janelas do Limiar (cadeado, manche, lápis).
# Os brasões que já tinham escultura (castelo, caveira, coroa, espadas, lanterna, lobo, pergaminho, sino, troféu, verme) só ganham a moldura no acaba.py.
import pecas4
from pecas4 import *
def an_bau():
    """tesouro: o baú aberto, cheio de ouro e pedras"""
    f = pecas4.fecha; pecas4.fecha = lambda *a, **k: None; pecas4.loja2(); pecas4.fecha = f
    for o in list(bpy.data.objects):
        if o.name.startswith('pedra'): bpy.data.objects.remove(o)
    q = np.random.RandomState(5); mo = torno([(0, -.022), (.13, -.022), (.135, 0), (.13, .022), (0, .022)], 24, n=2); objeto('monte', solta([poe(mo, (x, y, -.16 + .44 * max(0, 1 - (x / .78) ** 2) * (1 - (y / .6) ** 2) + q.uniform(-.03, .03)), (q.uniform(-38, 38), q.uniform(-38, 38), 0)) for x, y in zip(q.uniform(-.70, .70, 210), q.uniform(-.42, .34, 210))]), m_ouro('#9a5404', '#ffb820', '#ffe890', zinabre=0, rug=(.25, .4)))
    for x, y, z, r, c in ((-.30, -.34, .22, .19, ('#6a0410', '#ff2a3a')), (.26, -.30, .26, .17, ('#0a3aa0', '#3aa0ff')), (.0, -.10, .44, .16, ('#0c5a14', '#40e058')), (.56, -.28, .06, .13, ('#4a0a90', '#b050ff'))): objeto('gema', poe(gema(r, .8, 8, .5), (x, y, z), (58, 0, 12 * x)), m_pedra(c[0], c[1], 1.0), False)
    fecha(1.3, lado=-10, cima=16)
def an_ampulheta():
    """o tempo correndo: a ampulheta de ouro, com areia acesa"""
    ou = OURO_C(); G = lambda m: poe(m, (0, 0, 0), (0, 14, 0)); objeto('base', G(solta([torno([(0, s * .98), (.62, s * .98), (.66, s * .90), (.58, s * .84), (.50, s * .78), (0, s * .78)][::s], 60, n=3) for s in (1, -1)])), ou, False); objeto('coluna', G(solta([tubo_malha_([(math.cos(a) * r, math.sin(a) * r, z) for r, z in ((.50, -.80), (.54, -.40), (.50, 0), (.54, .40), (.50, .80))], [.05, .065, .045, .065, .05], 12) for a in (np.pi * .08, np.pi * .92, np.pi * 1.5 + 1.2, np.pi * .5)] + [poe(bolota_(.085, 14, 10), (math.cos(a) * .50, math.sin(a) * .50, 0)) for a in (np.pi * .08, np.pi * .92)])), ou)
    vd = Material('vidro'); objeto('vidro', G(torno([(.30, -.78), (.40, -.62), (.38, -.36), (.20, -.12), (.055, 0), (.20, .12), (.38, .36), (.40, .62), (.30, .78)], 60, n=8)), vd.liga(vd.no('BsdfPrincipled', {'Base Color': cor('#cfe6ff'), 'Roughness': .04, 'Transmission Weight': 1.0, 'IOR': 1.12, 'Alpha': .35}).outputs[0]))
    objeto('areia', G(solta([torno([(0, -.76), (.28, -.76), (.37, -.62), (.34, -.44), (.16, -.30), (0, -.22)], 50, n=5), torno([(.03, .04), (.17, .14), (.34, .34), (.35, .42), (.12, .36), (0, .32)], 50, n=5), tubo_([(0, 0, -.30), (0, 0, .10)], [.022, .022], 8, 2)])), m_liquido('#c86a04', '#ffd040', .8, 3, .2, '#fff0a0')); fecha(1.35, lado=-8, cima=10)
def an_estrelas():
    """chuva de estrelas: três caindo, com o rastro"""
    for x, z, r, L in ((-.34, -.42, .44, 1.45), (.52, -.10, .28, .95), (-.02, .44, .21, .70)):
        d = np.array((.64, .77)); n = np.array((-d[1], d[0]))
        for w, y, c, f, e in ((.62, .10, '#1a50e0', 1.0, 1.0), (.34, .05, '#70c0ff', 1.5, .86), (.13, 0, '#ffffff', 2.0, .70)): objeto('rastro', placa(np.array([[(x + d[0] * L * e * t + n[0] * r * w * k * (1 - t) ** .8, y, z + d[1] * L * e * t + n[1] * r * w * k * (1 - t) ** .8) for k in (-1, 0, 1)] for t in np.linspace(0, 1, 16)]), .02), m_luz(c, f), False)
        objeto('estrela', poe(estrela(5, r, r * .48, r * .36), (x, -.14, z), (0, 20, 0)), m_liquido('#d87800', '#ffd840', .55, 2, .2, '#fff6c0'), False)
    fecha(1.35, lado=-6, cima=4)
def an_sol():
    """o sol de ouro, com a pedra de fogo no meio"""
    ou = OURO_C(); objeto('raio', solta([ponta((math.cos(a) * .44, .04, math.sin(a) * .44), (math.cos(a + (.10 if k % 2 else 0)) * (1.0 if k % 2 == 0 else .80), .0, math.sin(a + (.10 if k % 2 else 0)) * (1.0 if k % 2 == 0 else .80)), .15 if k % 2 == 0 else .10, .07) for k, a in enumerate(np.arange(20) * 2 * np.pi / 20 + np.pi / 2)]), ou, False); objeto('disco', frente(torno([(0, .0), (.50, 0), (.54, .05), (.50, .11), (.42, .12), (.38, .08), (0, .08)], 70, n=3), -.10), ou, False); objeto('pedra', poe((lambda b: (b[0] * np.array((1, .55, 1), F), b[1], b[2]))(bolota_(.37, 40, 28)), (0, -.14, 0)), m_liquido('#c02004', '#ffa010', .9, 3, .3, '#fff0a0')); objeto('conta', solta([poe(bolota_(.040, 12, 8), (math.cos(a) * .46, -.20, math.sin(a) * .46)) for a in np.arange(12) * np.pi / 6]), m_luz('#ffe070', 1.0)); fecha(1.35, lado=-8, cima=6)
def an_vento():
    """vendaval: o funil girando, com pedra e folha no ar"""
    ag, tg = np.linspace(0, 2 * np.pi, 180), np.linspace(0, 1, 130); A_, T_ = np.meshgrid(ag, tg); R_ = (.07 + .80 * T_ ** 1.35) * (1 + .13 * np.abs(np.sin(A_ * 1.5 + T_ * 17)) ** .7 - .05); CX = .16 * np.sin(T_ * 5.2); L = [placa(np.stack([CX + np.cos(A_) * R_, np.sin(A_) * R_ * .62, -.96 + 1.70 * T_ + .07 * np.sin(A_ + 1)], 2)[:, ::-1], .03)]; M_ = []
    for k in range(6): t = .25 + .15 * k; a = np.linspace(k * 1.1, k * 1.1 + 2.6, 30); r = (.07 + .80 * t ** 1.35) * 1.22; M_.append(tubo_malha_([(.16 * math.sin(t * 5.2) + math.cos(q) * r, math.sin(q) * r * .62 - .05, -.96 + 1.70 * t + .05 * (q - a[0])) for q in a], [.006 + .022 * math.sin(np.pi * j / 29) for j in range(30)], 6))
    objeto('vento', solta(L), m_liquido('#3a78c0', '#c8ecff', .18, 2, .25, '#ffffff')); objeto('risco', solta(M_), m_luz('#a8e0ff', 1.4)); q = np.random.RandomState(4); objeto('pedra', solta([poe((lambda b: ((b[0] * q.uniform(.6, 1.2, 3)).astype(F), b[1], b[2]))(bolota_(.07, 8, 6)), (q.uniform(-.9, .9), -.5, q.uniform(-.9, .5)), tuple(q.uniform(0, 90, 3))) for _ in range(9)]), m_rocha('#2a2420', '#8a7a68', '#d8c8b0', '#0a0806', esc=3)); objeto('folha', solta([poe((lambda b: ((b[0] * np.array((1, .15, .45), F)).astype(F), b[1], b[2]))(bolota_(.10, 10, 8)), (x, -.55, z), (20, g, 30)) for x, z, g in ((-.72, .22, 30), (.78, -.22, -40), (-.50, -.52, 70), (.46, .86, 15))]), m_cera('#1c5a10', '#70d030', '#0a2004')); fecha(1.35, lado=-4, cima=8)
def an_demonio():
    """a fera: a caveira de chifres, com os olhos em brasa"""
    caveira((0, 0, -.14), (0, 0, 0), .80, m_osso_velho('#3a1410', '#a04838', '#ffb090', '#120404', aceso=('#ff3010', 12.0)), .0135); [luz('POINT', (l * .24, -.75, -.06), (0, 0, 0), 6, '#ff3010', .06) for l in (-1, 1)]
    objeto('chifre', solta([tubo_malha_([tuple(p) for p in curva(np.array([(l * .36, .02, .30), (l * .72, .0, .44), (l * .96, -.06, .74), (l * .78, -.14, 1.06)], float), 12)], list(np.interp(np.linspace(0, 1, len(curva(np.array([(0, 0, 0), (1, 0, 0), (2, 0, 0), (3, 0, 0)], float), 12))), [0, .3, .7, 1], [.20, .17, .11, .015])), 18) for l in (-1, 1)]), m_osso_velho('#1a1010', '#4a3834', '#c0a898', '#080404')); objeto('fogo', solta([chama(.62 - .2 * abs(x), .17, 3, (x, .30, .36 - .25 * abs(x))) for x in (-.30, 0, .30)]), m_chama('#ffd060', '#ff4a08', '#a00c02', 2.2, .35)); brilha(1.1, b='#ff8060', b2='#ff5030'); SAI(**{**DE_FRENTE, 'lado': -10, 'cima': 4})
def cadeado_(aberto):
    ou = OURO_C(); objeto('corpo', extruda(lambda X, Z: sd_caixa(X, Z, 0, -.36, .66, .52, .14), .26, .05, .9, 1.1, .018), ou, False); objeto('furo', solta([extruda(lambda X, Z: np.minimum(np.hypot(X, Z + .26) - .15, sd_caixa(X, Z, 0, -.50, .065, .20, .02)), .04, .01, .4, .9, .012, 0, -.29)]), m_liso('#120804', .7, 0, 0)); dx, dz = (.62, .16) if aberto else (0, 0)
    a = np.linspace(0, np.pi, 24); Q = [(-.42, 0, .0)] + [(math.cos(np.pi - b) * .42, 0, .40 + math.sin(b) * .42) for b in a] + [(.42, 0, .34 if aberto else .0)]; objeto('alca', poe(tubo_malha_(Q, [.125] * len(Q), 16), (dx * .0, 0, dz), (0, 0, 0)) if not aberto else poe(tubo_malha_(Q, [.125] * len(Q), 16), (-.10, 0, .20), (0, -16, 0)), m_ferro('#3a3e4a', '#a8b0c4', '#ffffff', rug=(.24, .44))); fecha(1.3, lado=-14, cima=8)
def ic_cadeado(): cadeado_(False)
def ic_cadeado2(): cadeado_(True)
def ic_manche():
    """brincadeira do Fliperama: o manche e os botões"""
    objeto('caixa', extruda(lambda X, Z: sd_caixa(X, Z, 0, -.62, .92, .32, .12), .50, .06, 1.1, 1.1, .02), m_liso('#2a1450', .3, 0, 1)); objeto('haste', tubo_([(-.28, -.05, -.34), (-.16, -.08, .42)], [.095, .085], 14, 3), m_ferro('#3a3e4a', '#a8b0c4', '#ffffff', rug=(.2, .4))); objeto('pomo', poe(bolota_(.34, 40, 28), (-.13, -.09, .60)), m_liso('#e01020', .18, 0, 1)); [objeto('botao', poe(torno([(0, .10), (.15, .10), (.18, .04), (.18, -.04), (0, -.04)], 30, n=3), (x, y, -.28)), m_liso(c, .2, 0, 1)) for x, y, c in ((.30, -.16, '#ffc020'), (.66, .02, '#20c0ff'))]; objeto('friso', frente(solta([extruda(lambda X, Z: np.abs(sd_caixa(X, Z, 0, -.62, .74, .17, .06)) - .022, .02, .006, 1.0, 1.0, .012, 0, -.53)]), 0) if False else extruda(lambda X, Z: np.abs(sd_caixa(X, Z, 0, -.62, .74, .17, .06)) - .025, .03, .006, 1.0, 1.0, .012, 0, -.53), m_luz('#ff50c0', 2)); fecha(1.35, lado=-16, cima=20)
def ic_lapis():
    """arrumar a barra: a pena de escrever no tinteiro"""
    objeto('pena', poe(infla(lambda X, Z: (lambda t, w: np.maximum(np.abs(X - .16 * np.sin(t * 2.4)) - w, np.abs(Z - .25) - .86))((Z + .6) / 1.7, .30 * np.clip(np.sin(np.clip((Z + .50) / 1.62, 0, 1) * np.pi) ** .6, 0, 1) + .002), .10, .16), (.20, -.02, .08), (0, 24, 0)), m_marmore('#c8d8f0', '#ffffff', '#88a4d8', esc=.8, veios=.2)); objeto('haste', poe(tubo_malha_([(.16 * math.sin((z + .6) / 1.7 * 2.4), -.14, z) for z in np.linspace(-.86, 1.0, 20)], list(np.linspace(.055, .014, 20)), 8), (.20, -.02, .08), (0, 24, 0)), OURO_C()); objeto('tinteiro', torno([(0, -.98), (.46, -.98), (.56, -.84), (.54, -.60), (.34, -.44), (.26, -.40), (.30, -.32), (.0, -.34)], 50, n=5), m_liquido('#0a1a5a', '#2a60e0', .3, 2, .2, '#c0d8ff')); objeto('aro', poe(aro((0, 0, 0), .30, .05), (0, 0, -.34)), OURO_C()); fecha(1.35, lado=-10, cima=8)
NOVOS5 = ['an_bau', 'an_ampulheta', 'an_estrelas', 'an_sol', 'an_vento', 'an_demonio', 'ic_cadeado', 'ic_cadeado2', 'ic_manche', 'ic_lapis']
PECAS.update({k: globals()[k] for k in NOVOS5})
if __name__ == '__main__':
    if arg('peca'): limpa(); PECAS[arg('peca')]()
    else: print(' '.join(NOVOS5))
