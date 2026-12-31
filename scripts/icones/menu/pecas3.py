# Terceira parte (31/12): os ícones pequenos de dentro das janelas (mochila, ficha, masmorras, chefes, agenda, textos). Sem moldura: aparecem com 18 a 40 px,
# então cada um é UMA forma grande e clara. O nome da função é o nome do arquivo em 3d/arte/ui.
from pecas2 import *
DE_FRENTE = dict(lado=-12, cima=8)
def cont(P, n=8):
    """contorno fechado e macio que passa por todos os pontos"""
    P = np.array(P, float); m = len(P); L = []
    for i in range(m):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % m], P[(i + 2) % m]
        for t in np.linspace(0, 1, n, endpoint=False): L.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return L
def poli(P, n=0, r=0.0): Q = cont(P, n) if n else P; return lambda X, Z: sd_poly(X, Z, Q) - r
uni = lambda *f: lambda X, Z: np.minimum.reduce([g(X, Z) for g in f])
menos = lambda f, g: lambda X, Z: np.maximum(f(X, Z), -g(X, Z))
bola2 = lambda x, z, r: lambda X, Z: np.hypot(X - x, Z - z) - r
def infla(f, alto=.20, larg=.25, lx=1.0, lz=1.0, passo=.014, y=0.0):
    """o desenho estufado: fino na beira, cheio no meio"""
    V = Volume((-lx - .05, -alto - .06, -lz - .05), (lx + .05, alto + .06, lz + .05), passo); X, Z = np.meshgrid(V.eixos[0], V.eixos[2], indexing='ij'); d = f(X, Z); t = np.clip(-d / larg, 0, 1); h = alto * np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1)); V.D = np.maximum(d[:, None, :], (np.abs(V.eixos[1])[None, :, None] - h[:, None, :]) * .7).astype(F); v, f_, at = V.malha(); v = np.asarray(v).copy(); v[:, 1] += y; return v, f_, at
frente = lambda m, d, x=0, z=0: poe(m, (x, -d, z), (90, 0, 0))
ACO = lambda: m_ferro('#5a6070', '#b4bccc', '#ffffff', rug=(.18, .36))
MARFIM = lambda: m_marmore('#d8c8a0', '#fff6dc', '#c8b080', esc=.8, veios=.2)
COURO = lambda: m_couro('#2c140a', '#8a4a1e', '#f0b878', (.36, .60))
RUBI = lambda f=.22: m_liquido('#7a0410', '#ff2040', f, 2.2, .08, '#ff9a90')
def fecha(k=1.3, **q): brilha(k); SAI(**{**DE_FRENTE, **q})


# ---------------------------------------------------------------- a mochila
def escudo_(x=0, z=0, e=1.0, y=0.0):
    P = cont([(0, .86), (.36, .74), (.72, .72), (.76, .20), (.58, -.36), (.0, -.92), (-.58, -.36), (-.76, .20), (-.72, .72), (-.36, .74)], 6); G = lambda m: poe(m, (x, y, z), (0, 0, 0), e)
    objeto('aco', G(infla(poli(P), .20, .40)), m_ferro('#24407a', '#5a88d0', '#d8ecff', rug=(.18, .34))); objeto('aro', G(solta([tubo_malha_([(a, -.04, b) for a, b in P + P[:1]], [.075, .075], 10)])), OURO_C()); objeto('sinal', G(solta(simbolo_espinhos(1.10, .10, (0, -.24, .0)))), OURO_C())
def inv_equip():
    """equipamentos: o escudo na frente da espada"""
    espada(42, .20, m_lamina('#8a94a8', '#d4dcea', '#ffffff', sujo='#2a3040'), OURO_C(), m_couro('#200608', '#7a161a', '#e06058'), m_luz('#ff1c10', 1.0)); escudo_(-.16, -.14, .60, -.05); fecha(1.35)
def st_def(): escudo_(); fecha(1.35)
def cajado_(g=0, y=0.0):
    G = lambda m: poe(m, (0, y, 0), (0, g, 0)); objeto('pau', G(solta([tubo_([(0, 0, -1.12), (.03, 0, -.5), (-.02, 0, .10), (0, 0, .46)], [.060, .064, .066, .078], 12, 10)] + [tubo_([(0, 0, .38), (s * .22, 0, .52), (s * .27, 0, .78), (s * .12, 0, .98)], [.060, .058, .050, .012], 10, 10) for s in (-1, 1)])), MADEIRA(2.0)); m, E = prisma(6, .13, .17, .46, .86, 1.10); objeto('pedra', G(m), m_diamante('#042a90', '#1a80ff', '#90d0ff', .45), False); objeto('fio', G(fios(E, .010)), m_luz('#8ad0ff', 1.0)); objeto('ouro', G(solta([poe(aro((0, 0, 0), .080, .030), (0, 0, z)) for z in (.36, .26, -1.0)])), OURO_C()); luz('POINT', (.7 * math.sin(math.radians(g)), -.5, .8), (0, 0, 0), 8, '#58b0ff', .1)
def inv_armas():
    """armas: a espada e o cajado"""
    espada(-41, .07, m_lamina('#8a94a8', '#d4dcea', '#ffffff', sujo='#2a3040'), OURO_C(), m_couro('#200608', '#7a161a', '#e06058'), m_luz('#ff1c10', 1.0)); cajado_(38, -.10); fecha(1.25, lado=-6)
def st_matk(): cajado_(36); fecha(1.25, lado=-6)
def st_atk(): espada(40, 0, m_lamina('#8a94a8', '#dce4f2', '#ffffff', sujo='#2a3040'), OURO_C(), m_couro('#200608', '#7a161a', '#e06058'), m_luz('#ff1c10', 1.0)); fecha(1.25, lado=-6)
def inv_material():
    """materiais: cristais saindo da pedra"""
    V = Volume((-1.0, -.62, -.92), (1.0, .60, -.10), .017); V.bola((0, 0, -.60), (.84, .46, .24), .1); V.bola((-.34, -.12, -.48), (.36, .30, .22), .1); V.D += .035 * V.ruido(.22, 3, 3); objeto('rocha', V.malha(), m_rocha('#2a2c36', '#7e8294', '#e6e8f0', '#07070c', esc=1.6))
    for x, z, r, h, g, c in ((0, -.55, .25, 1.40, -4, 0), (-.42, -.50, .19, .95, -28, 1), (.44, -.52, .20, 1.02, 26, 0), (.18, -.50, .13, .62, 52, 1), (-.20, -.50, .12, .55, -58, 0)): m, E = prisma(6, r * .8, r, 0, h * .72, h, gira=.4); G = lambda q: poe(q, (x, -.08 - .10 * c, z), (8, g, 0)); objeto('cristal', G(m), m_diamante(*(('#24046a', '#6a1cf0', '#c090ff') if c else ('#042070', '#0c6ae0', '#80d0ff')), .28), False); objeto('fio', G(fios(E, .010)), m_luz('#a0c8ff', .8))
    fecha(.95, cima=12)
TUNICA = cont([(-.24, .80), (-.50, .72), (-.92, .34), (-.70, .06), (-.48, .22), (-.46, -.20), (-.60, -.86), (0, -.94), (.60, -.86), (.46, -.20), (.48, .22), (.70, .06), (.92, .34), (.50, .72), (.24, .80), (0, .56)], 5)
def inv_roupas():
    """roupas: túnica azul com cinto e galões de ouro"""
    objeto('pano', infla(poli(TUNICA), .20, .30), m_tecido('#0a1e5a', '#2a62d0', '#a0c8ff', trama=34)); objeto('ouro', solta([tubo_malha_([(x, -.21 - .02 * math.cos(x * 3), -.20 + .03 * math.sin(x * 4)) for x in np.linspace(-.47, .47, 24)], [.075, .075], 10), tubo_([(-.26, -.08, .78), (-.14, -.22, .60), (0, -.24, .48), (.14, -.22, .60), (.26, -.08, .78)], [.050, .050], 10, 10), tubo_malha_([(x, -.15, -.88 - .06 * math.cos(x * 2)) for x in np.linspace(-.56, .56, 24)], [.055, .055], 10)] + [tubo_([(s * .90, -.06, .36), (s * .70, -.12, .10)], [.055, .055], 10, 3) for s in (-1, 1)]), OURO_C()); objeto('gema', frente(gema(.13, .7, 8, .5), .29, 0, -.18), m_pedra('#6a0410', '#ff2a3a', .9), False); fecha(1.4)
def inv_sitio():
    """sítio: o feixe de trigo"""
    L, H = [], []
    for k, g in enumerate((-40, -26, -13, 0, 13, 26, 40)):
        a = math.radians(g); P = lambda t: np.array((math.sin(a) * t * .92 + (.05 * k - .15) * (t < 0), -.04 * (3 - abs(k - 3)), -.10 + math.cos(a) * t)); H.append(tubo_([tuple(P(-.62) * (-.6, 1, 1)), tuple(P(0) * (.4, 1, 1)), tuple(P(.45))], [.030, .030], 7, 6))
        for j in range(5):
            for s in (-1, 1): q = P(.42 + j * .11); L.append(poe((bolota_(.075, 12, 8)[0] * np.array((.62, .62, 1.35), F), bolota_(.075, 12, 8)[1], {'comp': np.zeros(len(bolota_(.075, 12, 8)[0]), F)}), tuple(q + (s * .058 * math.cos(a), -.02, 0)), (0, g + s * 24, 0)))
        L.append(poe((bolota_(.07, 12, 8)[0] * np.array((.62, .62, 1.6), F), bolota_(.07, 12, 8)[1], {'comp': np.zeros(len(bolota_(.07, 12, 8)[0]), F)}), tuple(P(1.0)), (0, g, 0)))
    objeto('grao', solta(L), m_ouro('#8a4a02', '#f09a10', '#ffd860', zinabre=0, rug=(.40, .60))); objeto('talo', solta(H), m_liso('#a8640c', .6, 0, .1)); objeto('fita', solta([poe(aro((0, 0, 0), .20, .085), (0, -.04, -.14))] + [tubo_([(0, -.30, -.15), (q * .22, -.30, -.02 if k else -.34), (q * (.10 if k else .30), -.30, -.10 if k else -.52)], [.05, .05], 8, 8) for q in (-1, 1) for k in (0, 1)]), m_cera('#6a0408', '#d81c1c', '#2a0204')); fecha(1.3)
def frasco_(c0, c1, luz_, larg=1.0):
    pf = [(.0, -.92), (.46, -.92), (.72, -.72), (.76, -.38), (.56, -.02), (.27, .18), (.22, .34), (.22, .52)]; objeto('vidro', torno(pf + [(.31, .56), (.31, .64), (.18, .65)], 90), m_vidro(luz_, .02, .9, .02)); objeto('liquido', torno([(.0, -.87), (.42, -.87), (.67, -.70), (.71, -.38), (.58, -.06), (.44, .04), (.0, .05)], 80), m_liquido(c0, c1, .55, 2.6)); objeto('rolha', torno([(.0, .50), (.19, .50), (.21, .68), (.23, .90), (.0, .92)], 40, n=3), m_madeira('#4a2a12', '#a06a38', '#f0c088', 2.0)); objeto('gola', solta([poe(aro((0, 0, 0), .27, .055), (0, 0, .34)), poe(aro((0, 0, 0), .255, .035), (0, 0, .46))]), OURO_C())
    objeto('bolhas', solta([poe(bolota_(r, 14, 10), (x, -.50, z)) for x, z, r in ((-.18, -.30, .06), (.16, -.44, .05), (.03, -.22, .04), (.32, -.28, .05))]), m_luz(luz_, 1.6)); luz('POINT', (0, -1.2, -.3), (0, 0, 0), 10, luz_, .2)
def inv_usaveis(): frasco_('#4a0008', '#f0142c', '#ffd0d0'); fecha(1.2)
def st_sp(): frasco_('#02125a', '#1070ff', '#c8e4ff'); fecha(1.2)


# ---------------------------------------------------------------- a ficha
def st_hp(): objeto('pedra', coracao((0, 0, .04), (0, 0, 0), 1.25, .016), RUBI()); fecha(1.1, lado=-10)
def gota_(c0, c1, borda): objeto('gota', torno([(.0, -.92), (.34, -.88), (.62, -.60), (.66, -.26), (.48, .14), (.22, .52), (.07, .86), (.0, .98)], 90), m_liquido(c0, c1, .22, 2.0, .05, borda))
def st_roubo(): gota_('#4a0008', '#e00c20', '#ff8a80'); fecha(1.15)
def ic_gota(): gota_('#053a9a', '#28a4ff', '#d8f4ff'); fecha(1.15)
def raio_(): return [(.10, 1.0), (-.56, -.10), (-.10, -.06), (-.30, -1.0), (.60, .24), (.10, .20), (.50, 1.0)]
def st_aspd(): objeto('raio', infla(poli(raio_(), 0, .01), .20, .16), m_liquido('#c06000', '#ffb400', .30, 2, .14, '#ffe060')); fecha(1.05)
def st_crit():
    """acerto crítico: o alvo com a flecha no meio"""
    for r, h, m in ((.92, .06, m_madeira('#34190a', '#7c4a22', '#d8a064', 1.6, 0)), (.80, .09, m_cera('#8a0808', '#e42020', '#2a0204')), (.58, .11, MARFIM()), (.36, .13, m_cera('#8a0808', '#e42020', '#2a0204')), (.15, .15, OURO_C())): objeto('disco', frente(disco_(r, h, 80), 0), m)
    G = lambda m: poe(m, (0, -.12, 0), (32, 0, -38)); objeto('haste', G(tubo_([(0, 0, 0), (0, -.6, 0), (0, -1.5, 0)], [.045, .045], 10, 4)), MADEIRA(2.0)); objeto('pena', G(solta([poe(extruda(poli([(-.0, -.0), (.20, .12), (.20, .52), (0, .40)]), .012, .008, .3, .6, .012), (0, -1.0, 0), (90, a, 0)) for a in (20, 140, 260)])), m_tecido('#0a1e5a', '#3a7ae8', '#b0d0ff', trama=30)); fecha(1.35, lado=-14, cima=14)
def fogo_(e=1.0, y=0.0):
    C = lambda e, dz=0: poli([(x * e, (z + .92) * e - .92 + dz) for x, z in ((.0, -.92), (-.46, -.78), (-.66, -.38), (-.54, .02), (-.34, .22), (-.32, -.06), (-.16, .20), (-.12, .62), (.10, .98), (.22, .52), (.42, .24), (.46, .02), (.64, -.24), (.60, -.62), (.36, -.84))], 6)
    for q, dz, a, d, c0, c1, f, b in ((1.0, 0, .20, 0, '#8a1402', '#ff4a08', .42, '#ff9a40'), (.68, .02, .16, -.14, '#e86a02', '#ffa810', .60, '#ffd860'), (.38, .04, .12, -.27, '#ffc030', '#ffe890', .80, '#fff8d0')): objeto('fogo', poe(infla(C(q, dz), a, .24, 1.0, 1.05, .014, d), (0, y, 0), (0, 0, 0), e), m_liquido(c0, c1, f, 2, .3, b))
def st_dps():
    """dano por segundo: a espada em chamas"""
    fogo_(1.0, .30); espada(0, -.45, m_lamina('#8a94a8', '#dce4f2', '#ffffff', sujo='#2a3040'), OURO_C(), m_couro('#200608', '#7a161a', '#e06058'), m_luz('#ff1c10', 1.0)); fecha(1.05, lado=-6)
PENA = cont([(-.62, -.62), (-.60, -.20), (-.30, .30), (.20, .74), (.76, .94), (.72, .40), (.46, -.06), (.04, -.44), (-.34, -.66)], 6)
def pena_(G, m):
    def f(X, Z): d = sd_poly(X, Z, PENA); s = (X - Z) * .7071; t = (X + Z) * .7071; w = np.abs((t * 3.1 + np.abs(s) * 1.3) % 1.0 - .5); return np.maximum(d, np.where(np.abs(s) > .10, .035 - w * .35, -1)) if False else d + .030 * np.cos((t - np.abs(s) * .8) * 21) * np.clip(np.abs(s) * 5, 0, 1)
    objeto('pena', G(infla(f, .10, .30)), m); objeto('haste', G(solta([tubo_([(-.92, -.02, -.96), (-.5, -.09, -.48), (.1, -.12, .16), (.66, -.08, .82)], [.050, .046, .034, .012], 8, 12)])), OURO_C())
def st_flee(): pena_(lambda m: m, m_marmore('#a8c0e8', '#ffffff', '#88a4d8', esc=.8, veios=.2)); fecha(1.3)
BOTA = cont([(-.42, .86), (.26, .86), (.24, .20), (.34, -.16), (.80, -.40), (.92, -.66), (.86, -.84), (-.44, -.84), (-.50, -.50), (-.40, .0)], 6)
def st_speed():
    """velocidade: a bota com asa"""
    G = lambda m: poe(m, (.10, 0, -.06)); objeto('bota', G(infla(poli(BOTA), .26, .30)), COURO()); objeto('sola', G(extruda(poli([(-.48, -.90), (.90, -.90), (.90, -.76), (-.48, -.76)], 0, .02), .24, .04)), m_couro('#120804', '#3a2010', '#8a6040')); objeto('ouro', G(solta([tubo_malha_([(x, -.24 - .02 * math.cos(x * 4), .74) for x in np.linspace(-.42, .26, 16)], [.085, .085], 10), tubo_([(-.40, -.22, -.18), (0, -.30, -.20), (.36, -.24, -.10)], [.050, .050], 10, 10)])), OURO_C())
    W = [cont([(-.10, 0), (-.35, .34 + k * .0), (-.92 + .10 * k, .62 - .30 * k), (-.70 + .06 * k, .16 - .22 * k), (-.30, -.10 - .05 * k)], 6) for k in range(3)]; objeto('asa', solta([infla(poli(w), .09, .12, 1.1, 1.0, .014, -.34 + .07 * k) for k, w in enumerate(W)]), m_marmore('#a8c0e8', '#ffffff', '#88a4d8', esc=.8, veios=.15)); fecha(1.35)
def st_alcance():
    """alcance: arco e flecha"""
    a = np.linspace(-1.15, 1.15, 40); P = [(math.cos(t) * .95 - .40, 0, math.sin(t) * 1.02) for t in a]; G = lambda m: poe(m, (-.06, 0, 0), (0, -38, 0)); objeto('arco', G(solta([tubo_malha_(P, [.030, .060, .085, .090, .085, .060, .030], 12)])), MADEIRA(2.0)); objeto('ouro', G(solta([poe(bolota_(.062, 14, 10), P[i]) for i in (0, -1)] + [tubo_malha_(P[17:23], [.110, .110], 12)])), OURO_C()); objeto('corda', G(solta([tubo_([P[0], (-.44, 0, 0), P[-1]], [.018, .018], 6, 1)])), m_luz('#fff4d8', .8)); objeto('haste', G(tubo_([(-.60, -.06, 0), (.2, -.06, 0), (.90, -.06, 0)], [.042, .042], 10, 3)), m_madeira('#6a3c18', '#c08848', '#ffd898', 2, 0)); objeto('ponta', G(extruda(poli([(.80, -.15), (1.22, 0), (.80, .15), (.88, 0)]), .05, .02, 1.3, .3, .012, 0, -.06)), ACO()); objeto('pena', G(extruda(poli([(-.74, .15), (-.40, .15), (-.24, 0), (-.40, -.15), (-.74, -.15), (-.60, 0)]), .025, .01, 1.0, .3, .012, 0, -.08)), VERMELHO()); fecha(1.35, lado=-6)


# ---------------------------------------------------------------- vagas vazias: a forma talhada na pedra
def vaga_(f, extra=None):
    objeto('laje', extruda(menos(lambda X, Z: sd_caixa(X, Z, 0, 0, .98, .98, .20), f), .12, .05, 1.0, 1.0, .012, 0, .02), m_marmore('#2c3660', '#6a7ab4', '#1c2448', esc=1.0, quina='#b8c8ff', veios=.35)); objeto('fundo', extruda(lambda X, Z: sd_caixa(X, Z, 0, 0, .94, .94, .18), .05, .02, 1.0, 1.0, .02, 0, .05), m_liso('#0c1024', .7, 0, .1)); fecha(1.3, lado=0, cima=0, folga=1.0)
def slot_arma(): vaga_(uni(poli([(-.12, -.34), (-.12, .58), (0, .80), (.12, .58), (.12, -.34)], 0, .02), poli([(-.42, -.46), (.42, -.46), (.42, -.32), (-.42, -.32)], 0, .02), poli([(-.08, -.80), (.08, -.80), (.08, -.42), (-.08, -.42)], 0, .02), bola2(0, -.78, .13)))
def slot_armadura(): vaga_(poli([(-.26, .68), (-.62, .58), (-.72, .22), (-.50, .12), (-.52, -.30), (-.44, -.72), (.44, -.72), (.52, -.30), (.50, .12), (.72, .22), (.62, .58), (.26, .68), (0, .42)], 4))
def slot_botas(): vaga_(poli([(x * .78 - .12, z * .82) for x, z in BOTA]))
def slot_capacete(): vaga_(menos(poli([(0, .74), (.46, .58), (.62, .14), (.60, -.66), (.26, -.74), (.18, -.40), (-.18, -.40), (-.26, -.74), (-.60, -.66), (-.62, .14), (-.46, .58)], 5), uni(poli([(-.44, .02), (-.10, -.06), (-.10, -.18), (-.44, -.12)]), poli([(.44, .02), (.10, -.06), (.10, -.18), (.44, -.12)]))) if False else uni(menos(poli([(0, .76), (.46, .60), (.62, .14), (.60, -.66), (.24, -.76), (.16, -.30), (-.16, -.30), (-.24, -.76), (-.60, -.66), (-.62, .14), (-.46, .60)], 5), uni(poli([(-.46, .06), (-.12, -.04), (-.12, -.16), (-.46, -.08)]), poli([(.46, .06), (.12, -.04), (.12, -.16), (.46, -.08)])))))
def slot_joia(): vaga_(uni(menos(bola2(0, -.22, .52), bola2(0, -.22, .36)), poli([(-.30, .52), (-.16, .76), (.16, .76), (.30, .52), (0, .22)], 0, .02)))
def slot_luvas(): vaga_(uni(poli([(-.34, -.76), (.34, -.76), (.36, -.20), (.38, .10), (.34, .30), (-.34, .30), (-.36, -.10)], 4), *[poli([(x, .16), (x + .01 * k, h)], 0, .098) if False else (lambda X, Z, x=x, h=h: sd_caixa(X, Z, x, (h + .10) / 2, .088, (h - .10) / 2 + .05, .085)) for k, (x, h) in enumerate(((-.27, .62), (-.09, .74), (.09, .72), (.27, .58)))], poli([(.30, -.24), (.62, .10), (.70, .28), (.56, .32), (.32, .10)], 4)))


# ---------------------------------------------------------------- textos, chefes, agenda
def ic_coroa():
    """a coroa do reino"""
    ou = OURO_C(); A = np.linspace(0, 2 * np.pi, 201); tri = lambda a: 1 - np.abs((a * 5 / (2 * np.pi) + .25 + .5) % 1.0 * 2 - 1); P = np.array([[(math.cos(a) * (.74 + .12 * t), math.sin(a) * (.74 + .12 * t), -.46 + t * (.46 + .74 * tri(a))) for a in A] for t in np.linspace(0, 1, 14)]); objeto('coroa', solta([placa(P, .06), poe(aro((0, 0, 0), .77, .075), (0, 0, -.46)), poe(aro((0, 0, 0), .78, .045), (0, 0, -.14))] + [poe(bolota_(.095, 18, 12), (math.cos(a) * .87, math.sin(a) * .87, .78)) for a in (np.arange(5) - .25) * 2 * np.pi / 5]), ou); objeto('veludo', poe((bolota_(.70, 40, 24)[0] * np.array((1, 1, .62), F), bolota_(.70, 40, 24)[1], {'comp': np.zeros(len(bolota_(.70, 40, 24)[0]), F)}), (0, 0, -.18)), VERMELHO())
    objeto('gemas', solta([poe(gema(.115 if k % 2 == 0 else .08, .7, 8, .5), (math.cos(a) * .80, math.sin(a) * .80, -.30), (90, 0, math.degrees(a) + 90)) for k, a in enumerate(np.linspace(-np.pi * .98, -np.pi * .02, 7))]), m_pedra('#6a0410', '#ff2a3a', 1.0), False); fecha(1.35, lado=-4, cima=16)
def ic_mapa():
    """mapa aberto, com o caminho e o xis"""
    Y = lambda x: .13 * np.abs((x * 1.55 + 10.5) % 1.0 * 2 - 1); x = np.linspace(-.98, .98, 90); z = np.linspace(-.70, .70, 40); P = np.array([[(a, float(Y(a)), b + .03 * math.sin(a * 5) + .02 * math.sin(a * 23) * (abs(b) > .69)) for a in x] for b in z]); G = lambda m: poe(m, (0, 0, 0), (0, 8, 0)); objeto('folha', G(com_uv(placa(P, .03))), PAPEL()); fita_ = lambda L, w: placa(np.array([[(a + dx * w, float(Y(a)) - .045, b + dz * w) for dx, dz in ((-.7, -.7), (.7, .7))] for a, b in L]), .012)
    objeto('rio', G(solta([placa(np.array([[(a, float(Y(a)) - .040, b + w) for w in (-.06, .06)] for a, b in [(t, .30 + .14 * math.sin(t * 5)) for t in np.linspace(-.94, .30, 40)]]), .012)])), m_liso('#2a72c0', .5, 0, .2)); objeto('trilha', G(solta([frente(disco_(.052, .014, 16), .045 - float(Y(a)), a, b) for a, b in ((-.74, -.42), (-.56, -.30), (-.36, -.26), (-.16, -.32), (.04, -.36), (.22, -.24))] + [fita_([(.40 + s * t, .0 + t) for t in np.linspace(-.17, .17, 6)], .055 * (1 if s > 0 else 1)) if s < 0 else placa(np.array([[(.40 + t + w * .055 * .7, float(Y(.40 + t)) - .05, t - w * .055 * .7) for w in (-1, 1)] for t in np.linspace(-.17, .17, 6)]), .012) for s in (-1, 1)])), m_liso('#b01414', .5, 0, .2)); objeto('monte', G(solta([frente(extruda(poli([(-.15, -.10), (0, .16), (.15, -.10)]), .012, .006, .2, .2, .010), 0) if False else poe(extruda(poli([(-.15, -.10), (0, .18), (.15, -.10)]), .014, .006, .25, .25, .010), (a, float(Y(a)) - .05, b)) for a, b in ((.56, .40), (.74, .34), (-.70, .0))])), m_liso('#6a4420', .6, 0, .1)); fecha(1.35)
def ic_presente():
    """presente"""
    V = Volume((-.95, -.75, -.92), (.95, .75, .40), .017); V.caixa((0, 0, -.36), (.70, .55, .48), .04, .01); objeto('caixa', V.malha(), m_cera('#5a0408', '#d01c24', '#2a0204')); V = Volume((-.95, -.75, -.10), (.95, .75, .40), .017); V.caixa((0, 0, .18), (.80, .63, .13), .04, .01); objeto('tampa', V.malha(), m_cera('#7a060c', '#e42a30', '#2a0204')); ou = OURO_C(); V = Volume((-.95, -.80, -.92), (.95, .80, .44), .017); V.caixa((0, 0, -.36), (.13, .575, .49), .02, .01); V.caixa((0, 0, .18), (.13, .655, .15), .02, .01); V.caixa((0, 0, -.36), (.725, .11, .49), .02, .01); objeto('fita', V.malha(), ou)
    lc = lambda s: np.array([[(s * r * math.cos(t) * (1.0) + s * .0, w * (.4 + r), .36 + .02 + math.sin(t) * r * .62 + r * .30) for w in (-.17, 0, .17)] for t, r in [(q, .62 * math.sin(q * .5) ** 1.0 if False else .56 * abs(math.cos((q - .55) * .9))) for q in np.linspace(-1.05, 2.25, 40)]]); objeto('laco', solta([placa(lc(1), .05), placa(lc(-1), .05), poe(bolota_(.15, 20, 14), (0, -.03, .42))]), ou); fecha(1.35, lado=-20, cima=16)
def ic_alfinete():
    """alfinete de mapa"""
    objeto('corpo', torno([(.0, -1.0), (.05, -.92), (.22, -.52), (.46, -.10), (.60, .30), (.50, .66), (.26, .86), (.0, .92)], 90), m_cera('#7a0408', '#f02028', '#3a0206')); objeto('aro', frente(aro((0, 0, 0), .27, .070), .53, 0, .32), OURO_C()); objeto('miolo', frente(disco_(.27, .05, 60), .52, 0, .32), MARFIM()); fecha(1.3)
def ic_selo():
    """selo de cera verde, com o visto: feito"""
    objeto('selo', poe(pinga(.88, 0, 0, 0), (0, 0, 0)), m_cera('#0a4a18', '#22b040', '#042008')); objeto('aro', frente(aro((0, 0, 0), .60, .035), .085), m_cera('#0a4a18', '#4ad868', '#042008')); objeto('visto', extruda(poli([(-.40, .02), (-.26, .16), (-.08, -.04), (.30, .42), (.46, .28), (-.08, -.36)], 0, .02), .08, .03, .6, .6, .012, 0, -.10), OURO_C()); fecha(1.3, lado=-10)
def pegada_(): return uni(poli([(0, .08), (.30, -.08), (.50, -.46), (.40, -.74), (.14, -.72), (0, -.64), (-.14, -.72), (-.40, -.74), (-.50, -.46), (-.30, -.08)], 6), *[(lambda X, Z, x=x, z=z, a=a, b=b, g=g: (np.hypot(((X - x) * math.cos(g) + (Z - z) * math.sin(g)) / a, (-(X - x) * math.sin(g) + (Z - z) * math.cos(g)) / b) - 1) * min(a, b)) for x, z, a, b, g in ((-.66, .12, .18, .27, .35), (-.25, .56, .19, .30, .10), (.25, .56, .19, .30, -.10), (.66, .12, .18, .27, -.35))])
def ic_pegada(): objeto('pegada', infla(pegada_(), .20, .20), m_marmore('#a85c14', '#ffb850', '#7a3c08', esc=.8, veios=.25)); fecha(1.25)
def ic_olho_eco():
    """o olho do Eco, de pedra e turquesa"""
    objeto('pedra', solta([frente(disco_(.90, .10, 90), 0), frente(aro((0, 0, 0), .84, .10), .08)]), m_rocha('#3a4260', '#8c98bc', '#e0ecff', '#10142a', esc=1.6)); am = poli([(-.72, 0), (-.30, .32), (.0, .40), (.30, .32), (.72, 0), (.30, -.32), (0, -.40), (-.30, -.32)], 6); objeto('branco', infla(am, .10, .20, .8, .5, .012, -.12), MARFIM()); Q = cont([(-.72, 0), (-.30, .32), (.0, .40), (.30, .32), (.72, 0), (.30, -.32), (0, -.40), (-.30, -.32)], 6); objeto('aro', solta([tubo_malha_([(a, -.15, b) for a, b in Q + Q[:1]], [.055, .055], 10)]), OURO_C()); objeto('iris', frente((bolota_(.30, 40, 24)[0] * np.array((1, 1, .45), F), bolota_(.30, 40, 24)[1], {'comp': np.zeros(len(bolota_(.30, 40, 24)[0]), F)}), .18), m_liquido('#04707a', '#18f0e0', .8, 2.5, .05, '#d0ffff')); objeto('pupila', frente(disco_(.10, .02, 30), .325), m_breu()); fecha(1.25, lado=-8)
def ic_lobo():
    """alfas: a cabeça do lobo, de frente"""
    V = Volume((-1.05, -1.0, -1.05), (1.05, .55, 1.12), .018); V.bola((0, .0, .08), (.52, .42, .46), .05); [V.cone((l * .30, .05, .36), (l * .52, .10, 1.02), .24, .03, .08) for l in (-1, 1)]
    for l in (-1, 1):
        for z0, x1, z1 in ((.06, 1.0, .10), (-.12, .92, -.30), (-.28, .70, -.66), (-.40, .40, -.92)): V.cone((l * .34, .08, z0), (l * x1, .12, z1), .22, .015, .06)
    V.cone((0, -.18, -.04), (0, -.74, -.24), .28, .17, .10); V.cone((0, -.12, -.36), (0, -.56, -.56), .20, .10, .06); [V.cone((l * .10, -.40, .24), (l * .44, -.30, .38), .09, .05, .06) for l in (-1, 1)]; V.D += .014 * V.ruido(.10, 3, 3); objeto('pelo', V.malha(), m_marmore('#3c4458', '#98a4bc', '#1c2030', esc=2.0, quina='#f0f6ff', veios=.6)); objeto('orelha', solta([ponta((l * .33, -.13, .46), (l * .50, -.02, .90), .13, .05) for l in (-1, 1)]), m_liso('#7a2a30', .6, 0, .1)); objeto('olho', solta([poe((bolota_(.105, 20, 14)[0] * np.array((1.25, .6, .62), F), bolota_(.105, 20, 14)[1], {'comp': np.zeros(len(bolota_(.105, 20, 14)[0]), F)}), (l * .25, -.42, .17), (0, l * -24, 0)) for l in (-1, 1)]), m_luz('#ff9000', 1.3)); objeto('nariz', poe((bolota_(.13, 20, 14)[0] * np.array((1.15, .8, .8), F), bolota_(.13, 20, 14)[1], {'comp': np.zeros(len(bolota_(.13, 20, 14)[0]), F)}), (0, -.86, -.16)), m_liso('#08080c', .15, 0, 1.0)); objeto('dentes', solta([ponta((l * x, y, -.34), (l * x, y - .02, -.34 - h), .055, .05) for l in (-1, 1) for x, y, h in ((.11, -.78, .20), (.17, -.60, .10))]), m_osso_velho('#c8b890', '#fff4d8', '#ffffff', '#1c0c06')); fecha(1.5, lado=-14, cima=2)
def rolo_(selo=True):
    a = np.linspace(0, 2 * np.pi * 3.4, 220); r = .36 - .08 * a / (2 * np.pi); r = np.maximum(r, .06); X = np.linspace(-.96, .96, 40); P = np.stack([np.broadcast_to(X[:, None], (40, 220)), np.broadcast_to(np.cos(a) * r, (40, 220)), np.broadcast_to(np.sin(a) * r, (40, 220))], 2) + .012 * np.sin(X[:, None, None] * 9); G = lambda m: poe(m, (0, 0, 0), (0, -34, 0)); objeto('rolo', G(com_uv(pano(P))), PAPEL()); objeto('fita', G(solta([placa(np.array([[(x, math.cos(t) * .385, math.sin(t) * .385) for x in (-.12, 0, .12)] for t in np.linspace(0, 2 * np.pi, 60)]), .025)])), VERMELHO()); objeto('selo', G(solta([pinga(.30, -.36, 0, 0), frente(aro((0, 0, 0), .16, .025), .45)])), m_cera('#6a0408', '#e01c1c', '#2a0204'))
def ic_carta(): rolo_(); fecha(1.3)
def ic_faisca():
    """brilho"""
    objeto('b', poe(estrela(4, .60, .17, .16), (0, .02, 0), (0, 45, 0)), m_luz('#ff6a08', .9), False); objeto('a', estrela(4, 1.0, .20, .22), m_luz('#ffb818', 1.05), False); objeto('c', bolota_(.24, 30, 20), m_luz('#fff0b0', 1.4)); brilha(.5); SAI(lado=0, cima=0, expo=0)
def ic_lanterna():
    """lanterna das catacumbas, de fogo verde"""
    objeto('ferro', solta([torno([(.0, -.92), (.50, -.92), (.54, -.80), (.42, -.70), (.0, -.70)], 60, n=3), torno([(.0, .72), (.10, .70), (.16, .58), (.50, .34), (.54, .24), (.42, .22), (.0, .22)], 60, n=3), poe(aro((0, 0, 0), .17, .045, 'y'), (0, 0, .84))] + [tubo_([(math.cos(a) * .44, math.sin(a) * .44, -.74), (math.cos(a) * .46, math.sin(a) * .46, .26)], [.045, .045], 8, 3) for a in np.arange(6) * np.pi / 3 + .52]), m_ferro('#2a2c34', '#7a8090', '#ffffff', rug=(.24, .44))); objeto('fogo', chama(.92, .30, 4, (0, 0, -.68)), m_chama('#e8ffd0', '#30f060', '#04701c', 2.4, .3)); objeto('vidro', torno([(.36, -.72), (.40, -.24), (.36, .24)], 50, n=6), m_vidro('#80ffa0', .02, .5, .02)); luz('POINT', (0, -.75, -.2), (0, 0, 0), 14, '#40ff70', .2); fecha(1.35, cima=6)
def lua_(m, est): objeto('lua', infla(menos(bola2(0, 0, .92), bola2(.40, .20, .74)), .22, .26), m); objeto('estrela', solta([poe(estrela(4, r, r * .28, r * .25), (x, -.05, z)) for x, z, r in ((.36, .24, .26), (.62, -.16, .15))]), est, False)
def ic_lua(): lua_(m_liquido('#7a94d0', '#e8f2ff', .22, 2, .2, '#ffffff'), m_luz('#fff0b0', 1.6)); fecha(1.2)
def ic_noite(): lua_(m_liquido('#7a0410', '#ff2030', .35, 2, .14, '#ff9a90'), m_luz('#ff8a70', 1.6)); fecha(1.05)
def ic_globo():
    """globo do mundo"""
    G = lambda m: poe(m, (0, 0, .14), (0, 22, 0)); objeto('mar', G(bolota_(.62, 60, 40)), m_liquido('#063a9a', '#1c84e8', .15, 2, .15, '#a0d8ff')); V = Volume((-.70, -.70, -.70), (.70, .70, .70), .014); X, Y, Z = eixos_(V); q = np.sqrt(X * X + Y * Y + Z * Z); V.D = np.maximum(np.abs(q - .625) - .030, (.04 - V.ruido(.34, 12, 2)) * .25).astype(F); objeto('terra', G(V.malha()), m_marmore('#1c7a28', '#6ad848', '#0c4a14', esc=1, veios=.3)); ou = OURO_C(); objeto('ouro', solta([G(poe(aro((0, 0, 0), .76, .050, 'y'), (0, 0, 0))), G(tubo_([(0, 0, -.86), (0, 0, -.60)], [.05, .05], 10, 2)), G(tubo_([(0, 0, .60), (0, 0, .88)], [.05, .05], 10, 2)), torno([(.0, -.98), (.46, -.98), (.48, -.90), (.26, -.84), (.10, -.76), (.07, -.60), (.0, -.58)], 50, n=4)]), ou); fecha(1.35, cima=10)
def ic_trombeta():
    """trombeta de anúncio, com a flâmula"""
    G = lambda m: poe(m, (0, 0, .16), (0, -24, 0)); objeto('ouro', G(solta([poe(torno([(.0, -.98), (.10, -.98), (.12, -.93), (.055, -.86), (.055, -.20), (.075, .20), (.13, .50), (.24, .74), (.42, .90), (.44, .92), (.38, .90), (.10, .50), (.0, .40)], 60, n=4), (0, 0, 0), (0, 90, 0))] + [poe(aro((0, 0, 0), .085, .032, 'x'), (x, 0, 0)) for x in (-.62, -.10)])), OURO_C()); u = np.linspace(0, 1, 14); objeto('flamula', G(placa(np.array([[(-.60 + .56 * a, -.03 + .05 * math.sin(a * 6 + b * 3), -.06 - b * (.72 + .20 * abs(a * 2 - 1))) for a in u] for b in u]), .03)), VERMELHO()); objeto('franja', G(solta([tubo_malha_([(-.60 + .56 * a, -.05 + .05 * math.sin(a * 6 + 3), -.06 - (.72 + .20 * abs(a * 2 - 1))) for a in u], [.035, .035], 8)])), OURO_C()); fecha(1.35)
def ic_porta():
    """porta de madeira no arco de pedra"""
    A = lambda R, b: uni(lambda X, Z: np.maximum(np.hypot(X, Z - .20) - R, -(Z - .20)), lambda X, Z: sd_caixa(X, Z, 0, (.20 + b) / 2, R, (.20 - b) / 2, .01)); objeto('arco', extruda(menos(A(.78, -.94), A(.52, -1.1)), .22, .05, .9, 1.05, .014, .02), PEDRA(1.6)); objeto('porta', extruda(lambda X, Z: np.maximum(A(.53, -.94)(X, Z), .012 - np.abs((X + .53) % .265 - .1325 + .0) * 0 - 1), .08, .02, .7, 1.05, .014), m_madeira('#4a2410', '#a86430', '#f0b070', 1.6, 2)); objeto('fresta', solta([tubo_([(x, -.085, -.92), (x, -.085, .60)], [.012, .012], 6, 2) for x in (-.26, 0, .26)]), m_breu()); objeto('ferro', solta([placa(np.array([[(x, -.10, z + d) for x in np.linspace(-.52, .52, 6)] for d in (-.055, .055)]), .03) for z in (-.55, .15)] + [frente(aro((0, 0, 0), .11, .030), .14, .30, -.22)]), OURO_C()); fecha(1.4)
def ic_ciclo():
    """de novo: as duas setas em volta"""
    for s, m in ((0, OURO_C()), (180, m_ferro('#24407a', '#5a98f0', '#e0f0ff', rug=(.18, .34)))):
        def f(X, Z): r = np.hypot(X, Z); a = np.degrees(np.arctan2(Z, X)); arc = np.maximum(np.abs(r - .64) - .135, np.maximum(-(a - 22), a - 152) * .011); return arc
        c = lambda a, r: (math.cos(math.radians(a)) * r, math.sin(math.radians(a)) * r); T = poli([c(26, .28), c(26, 1.0), c(-22, .66)]); objeto('seta', poe(extruda(uni(f, T), .14, .05, 1.05, 1.05, .013), (0, 0, 0), (0, s, 0)), m)
    fecha(1.35)
def ic_engrenagem(): f = lambda X, Z: (lambda r, a: np.maximum((r - (.74 + .22 * np.clip(np.cos(a * 8) * 2.2 + .3, 0, 1))) * .86, .36 - r))(np.hypot(X, Z), np.arctan2(Z, X)); objeto('roda', extruda(f, .18, .05, 1.0, 1.0, .013), OURO_C()); objeto('aro', solta([frente(aro((0, 0, 0), .37, .065), .16), frente(aro((0, 0, 0), .62, .028), .18)]), ACO()); fecha(1.35)
def ic_passaro():
    """andorinha"""
    m = m_liquido('#0a2a7a', '#3a86f0', .12, 2, .25, '#c0e0ff'); objeto('asa2', infla(poli([(.0, .12), (.10, .44), (.42, .84), (.92, .98), (.70, .62), (.40, .24), (.22, .0)], 6), .10, .14, 1.05, 1.05, .014, .14), m); objeto('corpo', infla(uni(poli([(-.92, .22), (-.68, .40), (-.40, .38), (.10, .10), (.44, -.24), (.30, -.34), (-.10, -.24), (-.50, .02), (-.70, .14)], 6), poli([(.30, -.12), (.62, -.40), (1.02, -.52), (.66, -.62), (.36, -.44), (.62, -.92), (.24, -.60), (.12, -.30)], 0, .01)), .20, .20), m); objeto('peito', infla(poli([(-.72, .16), (-.50, .20), (-.10, .0), (.22, -.24), (.0, -.24), (-.42, .0)], 6), .13, .14, 1, 1, .014, -.12), MARFIM()); objeto('asa', infla(poli([(-.30, .20), (-.36, .52), (-.10, .82), (.10, .98), (.12, .60), (.20, .24), (.14, -.04)], 6) if False else poli([(-.34, .22), (-.30, -.10), (-.42, -.56), (-.72, -.98), (-.20, -.76), (.10, -.38), (.16, .02)], 6), .09, .14, 1.05, 1.05, .014, -.26), m); objeto('papo', infla(poli([(-.78, .24), (-.64, .28), (-.56, .14), (-.68, .12)], 5), .10, .08, 1, 1, .012, -.16), m_cera('#a02008', '#ff6a28', '#3a0a04')); objeto('olho', poe(bolota_(.045, 14, 10), (-.62, -.20, .30)), m_liso('#040408', .1, 0, 1.0)); fecha(1.35, lado=-6)
def ic_galaxia():
    """galáxia"""
    rs = np.random.RandomState(3); B = {k: [] for k in range(4)}
    for k in range(900):
        t = rs.uniform(0, 1) ** .8; a = t * 5.6 + (k % 2) * np.pi; r = .12 + .86 * t; q = rs.normal(0, .025 + .035 * t, 3); B[rs.randint(0, 3) if t > .25 else 3].append(poe(bolota_(rs.uniform(.016, .040) * (1.3 - .5 * t), 8, 6), (math.cos(a) * r + q[0], math.sin(a) * r + q[1], q[2] * .6)))
    G = lambda m: poe(m, (0, 0, 0), (58, 18, 0))
    for k, (c, f) in enumerate((('#2a60ff', 1.1), ('#a020ff', 1.1), ('#30b8ff', 1.0), ('#ffb040', 1.1))): objeto('astro', G(solta(B[k])), m_luz(c, f))
    objeto('nucleo', bolota_(.20, 30, 20), m_luz('#ffd880', 1.4)); brilha(.5); SAI(lado=0, cima=0, expo=0)
def ic_orelha():
    """ouvir"""
    pele = m_cera('#c87848', '#ffc090', '#6a2c14'); P = [(-.10, .90), (.28, .82), (.46, .50), (.42, .14), (.22, -.14), (.12, -.44), (-.06, -.78), (-.30, -.84), (-.42, -.60), (-.42, -.10), (-.50, .30), (-.42, .70)]; objeto('orelha', infla(poli(P, 6), .16, .18, .8, 1.0), pele); objeto('dobra', solta([tubo_([(-.30, -.14, .20), (-.36, -.16, .56), (-.08, -.18, .80), (.24, -.18, .72), (.37, -.18, .44), (.30, -.18, .12), (.10, -.18, -.16)], [.075, .085, .090, .090, .085, .080, .060], 12, 14), tubo_([(-.06, -.16, .54), (.12, -.18, .42), (.12, -.18, .16), (-.06, -.17, -.10), (-.24, -.16, -.22)], [.055, .070, .070, .060, .050], 10, 12)]), pele); objeto('furo', infla(poli([(-.24, .16), (-.04, .22), (-.04, .0), (-.20, -.08)], 6), .06, .06, .5, .5, .012, -.13), m_liso('#4a1408', .7, 0, .1)); objeto('som', solta([tubo_malha_([(.10 + math.cos(t) * r, 0, .16 + math.sin(t) * r) for t in np.linspace(-.62, .62, 20)], [.050, .050], 10) for r in (.66, .92)]), OURO_C()); fecha(1.35, lado=-6)
def ic_sino():
    """sino de ouro"""
    objeto('sino', torno([(.40, -.52), (.70, -.62), (.76, -.54), (.62, -.36), (.50, .10), (.42, .42), (.22, .62), (.0, .66)], 90, n=8), OURO_C()); objeto('faixa', solta([poe(aro((0, 0, 0), .53, .032), (0, 0, .0)), poe(aro((0, 0, 0), .63, .035), (0, 0, -.38)), poe(aro((0, 0, 0), .15, .055, 'y'), (0, 0, .76))]), OURO_C()); objeto('badalo', poe(bolota_(.17, 24, 16), (0, -.05, -.74)), m_ferro('#3a2a14', '#8a6a34', '#ffe0a0')); objeto('fita', solta([placa(np.array([[(s * (.06 + .52 * t) , -.06 - .05 * math.sin(t * 5), .74 + .16 * math.sin(t * 3.0) + w * (.4 + t)) for w in (-.10, .10)] for t in np.linspace(0, 1, 14)]), .03) for s in (-1, 1)]), VERMELHO()); fecha(1.35)
def ic_verme():
    """o Verme Colossal"""
    C = [(.86, .25, -.98), (.66, .20, -.46), (.30, .15, .04), (-.02, 0, .30), (-.20, -.34, .30)]; c = curva(np.array(C, float), 14); objeto('corpo', solta([tubo_malha_([tuple(p) for p in c], [.40, .42, .44, .46, .50], 30)] + [poe(aro((0, 0, 0), .435, .070), tuple(p)) if False else tubo_malha_([tuple(p), tuple(p + (c[min(i + 1, len(c) - 1)] - c[max(i - 1, 0)]) * .5)], [.49, .49], 30) for i, p in list(enumerate(c))[2:-6:5]]), m_cera('#3a5a24', '#9ac058', '#14200a')); G = lambda m: poe(m, (-.24, -.40, .30), (8, 0, -14)); objeto('boca', G(frente(aro((0, 0, 0), .46, .125), 0)), m_cera('#6a2430', '#e07880', '#2a0a10')); objeto('goela', G(frente(disco_(.42, .02, 50), -.10)), m_liso('#30040a', .3, 0, .6)); T = []
    for n, r, h, y in ((11, .44, .30, .06), (8, .30, .20, -.04)):
        for k in range(n): a = 2 * np.pi * k / n; T.append(ponta((math.cos(a) * r, -y, math.sin(a) * r), (math.cos(a) * (r - h), -y - .10, math.sin(a) * (r - h)), .085, .075))
    objeto('dentes', G(solta(T)), m_osso_velho('#c8b890', '#fff4d8', '#ffffff', '#1c0c06')); fecha(1.4, lado=-10, cima=4)
def ic_casa():
    """casa"""
    V = Volume((-.85, -.70, -.92), (.85, .70, .30), .017); V.caixa((0, 0, -.40), (.62, .50, .46), .02, .006); objeto('parede', V.malha(), m_marmore('#d8c8a0', '#fff6dc', '#b89868', esc=1.2, veios=.3)); objeto('frente', extruda(poli([(-.62, .0), (0, .72), (.62, .0)]), .49, .02, .8, .9, .016), m_marmore('#d8c8a0', '#fff6dc', '#b89868', esc=1.2, veios=.3)); objeto('telhado', extruda(poli([(-.96, -.10), (0, .94), (.96, -.10), (.80, -.16), (0, .70), (-.80, -.16)], 0, .02), .62, .03, 1.05, 1.05, .016), m_tecido('#5a0c06', '#d0401c', '#ff9a60', trama=16)); objeto('madeira', solta([tubo_([(x, -.51, -.86), (x, -.51, .0)], [.045, .045], 8, 2) for x in (-.60, .60)] + [tubo_([(-.62, -.51, .0), (.62, -.51, .0)], [.045, .045], 8, 2)]), MADEIRA(2)); objeto('porta', extruda(lambda X, Z: sd_caixa(X, Z, -.22, -.56, .19, .30, .05), .04, .02, .7, .95, .014, 0, -.50), m_madeira('#3a1c0a', '#8a4c20', '#e0a060', 2, 2)); objeto('janela', extruda(lambda X, Z: sd_caixa(X, Z, .30, -.38, .16, .16, .02), .03, .01, .7, .95, .014, 0, -.50), m_luz('#ffa820', 1.2)); objeto('chamine', poe(tubo_([(0, 0, 0), (0, 0, .62)], [.12, .12], 4, 2), (.52, .20, .40)), PEDRA(2)); fecha(1.45, lado=-24, cima=12)
def ic_adaga():
    """adaga"""
    G = lambda m: poe(m, (0, 0, .02), (0, 40, 0)); W = lambda t: .20 * (1 - .35 * t) * min(1, max(0, (1 - t) / .45)) ** .8 + .001; objeto('lamina', G(poe(lamina_reta(1.20, W, .14, 240, 30, .34, .40), (0, 0, -.22))), m_lamina('#8a94a8', '#dce4f2', '#ffffff', sujo='#2a3040')); objeto('guarda', G(solta([tubo_([(-.40, 0, -.14), (-.20, 0, -.26), (.20, 0, -.26), (.40, 0, -.14)], [.055, .085, .085, .055], 12, 10), poe(bolota_(.13, 20, 14), (0, 0, -.92))] + [poe(bolota_(.075, 16, 12), (s * .41, 0, -.13)) for s in (-1, 1)])), OURO_C()); objeto('punho', G(solta([tubo_([(0, 0, -.86), (0, 0, -.56), (0, 0, -.28)], [.080, .100, .080], 14, 8)] + [poe(aro((0, 0, 0), .088, .024), (0, 0, z)) for z in np.linspace(-.78, -.36, 6)])), m_couro('#200636', '#6a22a8', '#c890f0')); objeto('gema', G(frente(gema(.09, .8, 8, .5), .08, 0, -.26)), m_luz('#a020ff', 1.1), False); fecha(1.3, lado=-6)
def ic_alambique():
    """alquimia: os dois frascos"""
    def fr(x, z, e, c0, c1, l): G = lambda m: poe(m, (x, 0, z), (0, 0, 0), e); objeto('vidro', G(torno([(.0, -.60), (.34, -.56), (.58, -.30), (.60, .0), (.44, .32), (.18, .50), (.16, .90), (.24, .96), (.18, 1.0)], 70)), m_vidro(l, .02, .9, .02)); objeto('liquido', G(torno([(.0, -.55), (.32, -.51), (.53, -.29), (.55, .0), (.50, .14), (.0, .15)], 70)), m_liquido(c0, c1, .6, 2.6)); objeto('ouro', G(solta([poe(aro((0, 0, 0), .20, .050), (0, 0, .54)), poe(aro((0, 0, 0), .24, .040), (0, 0, .97))])), OURO_C()); objeto('bolha', G(solta([poe(bolota_(r, 12, 8), (a, -.42, b)) for a, b, r in ((-.15, -.1, .06), (.14, -.24, .05), (.02, .04, .045))])), m_luz(l, 1.6))
    fr(-.26, -.02, 1.0, '#2a0460', '#a030ff', '#e8c8ff'); fr(.50, -.34, .62, '#013a10', '#10d83c', '#c8ffd0'); luz('POINT', (0, -1.2, -.2), (0, 0, 0), 10, '#d0a0ff', .2); fecha(1.2)
def ic_anzol():
    """anzol, com a pena de isca"""
    G = lambda m: poe(m, (0, 0, 0), (0, 14, 0)); objeto('anzol', G(solta([tubo_([(.30, 0, .72), (.30, 0, .10), (.28, 0, -.40), (.02, 0, -.78), (-.36, 0, -.62), (-.48, 0, -.26), (-.46, 0, .04)], [.062, .070, .085, .092, .085, .060, .008], 14, 16), poe(aro((0, 0, 0), .13, .045, 'y'), (.30, 0, .84)), ponta((-.47, 0, -.16), (-.22, 0, -.20), .07, .06)])), m_prata('#8a94a8', '#eef4ff', '#ffffff')); objeto('fio', G(solta([poe(aro((0, 0, 0), .088, .030), (.30, 0, z)) for z in (.48, .40, .32)])), OURO_C()); objeto('pena', G(poe(solta([infla(poli(PENA), .10, .30, 1.0, 1.0, .02)]), (.36, -.12, -.06), (0, 168, 0), .46)), m_cera('#8a0808', '#ff3028', '#2a0204')); fecha(1.35, lado=-6)
def ic_aviso():
    """aviso"""
    P = [(0, .80), (.86, -.70), (-.86, -.70)]; objeto('borda', extruda(poli(P, 0, .12), .10, .05, 1.05, 1.0, .013), OURO_C()); objeto('placa', extruda(poli(P, 0, -.06), .15, .04, 1.05, 1.0, .013), m_cera('#8a0808', '#e82420', '#2a0204')); objeto('sinal', solta([extruda(poli([(-.13, .30), (.13, .30), (.07, -.24), (-.07, -.24)], 0, .02), .06, .03, .3, .5, .012, 0, -.16), frente((bolota_(.13, 24, 16)[0] * np.array((1, 1, .6), F), bolota_(.13, 24, 16)[1], {'comp': np.zeros(len(bolota_(.13, 24, 16)[0]), F)}), .17, 0, -.46)]), MARFIM()); fecha(1.35)
def ic_bola_cristal():
    """bola de cristal"""
    objeto('bola', poe(bolota_(.66, 60, 40), (0, 0, .24)), m_liquido('#2a0a7a', '#8a6aff', .45, 1.7, .03, '#e8f0ff', (.30, .72))); objeto('luz', poe(estrela(4, .30, .09, .06), (-.08, -.66, .30)), m_luz('#ffffff', 2.4), False); objeto('base', solta([torno([(.0, -.92), (.62, -.92), (.66, -.80), (.48, -.66), (.42, -.50), (.52, -.34), (.46, -.32), (.0, -.44)], 60, n=4), poe(aro((0, 0, 0), .50, .055), (0, 0, -.34))]), OURO_C()); objeto('gema', solta([poe(gema(.09, .7, 8, .5), (math.cos(a) * .58, math.sin(a) * .58, -.76), (70, 0, math.degrees(a) + 90)) for a in (-2.4, -1.57, -.75)]), m_pedra('#6a0410', '#ff2a3a', .9), False); fecha(1.2)
def ic_caixote():
    """caixote"""
    V = Volume((-.95, -.95, -.95), (.95, .95, .95), .022); V.caixa((0, 0, 0), (.68, .68, .68), .02, .006); objeto('dentro', V.malha(), m_madeira('#34190a', '#8a5226', '#d8a064', 1.4, 2)); L = []
    for s in (-1, 1):
        for q in (-1, 1): L += [((s * .68, q * .68, 0), (.11, .11, .80)), ((s * .68, 0, q * .68), (.11, .80, .11)), ((0, s * .68, q * .68), (.80, .11, .11))]
    V = Volume((-.95, -.95, -.95), (.95, .95, .95), .022); [V.caixa(a, b, .02, .006) for a, b in L]; objeto('ripas', V.malha(), m_madeira('#4a2610', '#b8743a', '#ffd090', 1.4, 0)); objeto('trava', solta([placa(np.array([[(t + w * .09, -.74, t - w * .09) for w in (-1, 1)] for t in np.linspace(-.62, .62, 8)]), .07), placa(np.array([[(.74, t + w * .09, t - w * .09) for w in (-1, 1)] for t in np.linspace(-.62, .62, 8)]), .07)]), m_madeira('#4a2610', '#a86832', '#ffd090', 1.4, 0)); objeto('prego', solta([poe(bolota_(.05, 12, 8), (s * .68, -.80, q * .68)) for s in (-1, 1) for q in (-1, 1)]), ACO()); fecha(1.5, lado=-32, cima=22)
def ic_chama():
    """fogo"""
    fogo_(); fecha(.9, lado=-8)
def ic_coracao_partido():
    """coração partido"""
    for s in (-1, 1):
        V = Volume((-1.0, -.62, -1.05), (1.0, .62, .95), .016); X, Y, Z = eixos_(V); x, y, z = X / .74, Y / .74 * 1.2, Z / .74 + .06; k = x * x + 2.25 * y * y + z * z - 1; f = k ** 3 - x * x * z ** 3 - .1125 * y * y * z ** 3; g = np.stack(np.gradient(f, .016)); V.D = (f / (np.sqrt((g ** 2).sum(0)) + .35)).astype(F); zz = .15 * (np.abs((Z * 2.1 + 10.1) % 1.0 * 2 - 1) * 2 - 1); V.D = np.maximum(V.D, -s * (X - zz) + .03).astype(F); objeto('metade', poe(V.malha(), (s * .10, 0, 0), (0, s * 9, 0)), m_cera('#5a040c', '#e01828', '#2a0206'))
    fecha(1.3, lado=-6)
def ic_estatua():
    """cabeça de mármore"""
    V = Volume((-.85, -.90, -1.10), (.85, .80, 1.0), .016); V.bola((0, .08, .26), (.50, .58, .60), .04); V.bola((0, -.16, -.10), (.38, .40, .46), .10); V.cone((0, .14, -.30), (0, .16, -.86), .27, .30, .08); V.caixa((0, .10, -.96), (.52, .36, .12), .06, .04); V.cone((0, -.50, .20), (0, -.72, -.08), .065, .115, .05); [V.bola((l * .20, -.62, .20), (.135, .12, .085), .03, True) for l in (-1, 1)]; [V.bola((l * .20, -.44, .19), (.085, .08, .058), .02) for l in (-1, 1)]; [V.cone((l * .08, -.54, .34), (l * .34, -.42, .32), .05, .045, .04) for l in (-1, 1)]; V.bola((0, -.54, -.245), (.15, .08, .04), .03); V.bola((0, -.53, -.325), (.12, .08, .045), .03); V.bola((0, -.60, -.285), (.17, .05, .012), .01, True); V.bola((0, -.44, -.46), (.16, .14, .11), .05)
    rs = np.random.RandomState(5)
    for k in range(70):
        a, b = rs.uniform(-2.6, 2.6), rs.uniform(.12, 1.2); x, y, z = math.sin(a) * math.cos(b) * .52, .10 - math.cos(a) * math.cos(b) * .60, .30 + math.sin(b) * .60
        if y < -.30 and z < .56: continue
        V.bola((x, y, z), (.12, .12, .10), .02)
    objeto('busto', V.malha(), m_marmore('#a8a8b0', '#ffffff', '#788098', esc=1.2, veios=.45)); fecha(1.35, lado=-20, cima=4)
def ic_isca():
    """armadilha com a carne"""
    f = m_ferro('#3a3c44', '#8a90a0', '#ffffff', rug=(.24, .44)); T = []
    for k in range(22): a = 2 * np.pi * k / 22; T.append(ponta((math.cos(a) * .84, math.sin(a) * .62, -.46), (math.cos(a) * .80, math.sin(a) * .58, -.10 if math.sin(a) < 0 else .02), .10, .07))
    v, q, at = aro((0, 0, 0), .84, .075); v = np.asarray(v) * np.array((1, .74, 1), F); objeto('ferro', solta([poe((v, q, at), (0, 0, -.50))] + T + [tubo_([(-.98, 0, -.52), (0, 0, -.60), (.98, 0, -.52)], [.075, .075], 10, 4)]), f)
    G = lambda m: poe(m, (.04, -.05, .10), (0, 52, 0)); objeto('carne', G(torno([(.0, -.62), (.24, -.56), (.40, -.30), (.36, .02), (.18, .30), (.10, .44), (.0, .46)], 60)), m_cera('#5a1c08', '#d86a28', '#2a0c04')); objeto('osso', G(solta([tubo_([(0, 0, .30), (0, 0, .80)], [.075, .065], 12, 3)] + [poe(bolota_(.10, 16, 12), (d, 0, .84)) for d in (-.07, .07)])), MARFIM()); fecha(1.45, cima=18)
def ic_proibido(): v = m_cera('#7a0408', '#f02420', '#2a0204'); objeto('aro', frente(aro((0, 0, 0), .74, .175), 0), v); objeto('barra', poe(extruda(lambda X, Z: sd_caixa(X, Z, 0, 0, .74, .13, .03), .11, .04, .9, .3, .013), (0, 0, 0), (0, 45, 0)), v); fecha(1.3)


# ---------------------------------------------------------------- masmorras e trajes
def dg_catacumbas():
    """catacumbas: a caveira nos ossos cruzados"""
    os_ = m_osso_velho('#8a7850', '#e8dab0', '#fffaf0', '#140a04'); objeto('ossos', solta([poe(solta([tubo_([(-1.0, 0, 0), (0, 0, 0), (1.0, 0, 0)], [.095, .075, .095], 12, 8)] + [poe(bolota_(.135, 16, 12), (s * 1.0, 0, q * .10)) for s in (-1, 1) for q in (-1, 1)]), (0, .10, -.42), (0, g, 0)) for g in (30, -30)]), os_); caveira((0, -.10, .16), (0, 0, 0), .80, m_osso_velho('#8a7850', '#e8dab0', '#fffaf0', '#06140a', aceso=('#30ff60', 7.0)), .0135); [luz('POINT', (l * .24, -.75, .22), (0, 0, 0), 5, '#40ff70', .06) for l in (-1, 1)]; fecha(1.2, lado=-10, cima=4)
def dg_mina():
    """mina: as picaretas cruzadas"""
    for g, y in ((42, .08), (-42, -.08)): G = lambda m: poe(m, (0, y, -.04), (0, g, 0)); objeto('cabo', G(tubo_([(0, 0, -1.04), (0, 0, 0), (0, 0, .86)], [.075, .062, .080], 12, 8)), MADEIRA(2)); objeto('ferro', G(solta([tubo_([(-.72, 0, .46), (-.40, 0, .68), (0, 0, .76), (.40, 0, .68), (.72, 0, .46)], [.010, .085, .125, .085, .010], 14, 14)])), ACO()); objeto('ouro', G(solta([poe(aro((0, 0, 0), .10, .036), (0, 0, z)) for z in (.60, .90, -.96)])), OURO_C())
    objeto('faisca', poe(estrela(4, .34, .10, .08), (0, -.30, .0)), m_luz('#ffa818', 1.2), False); fecha(1.4, lado=-6)
def dg_torre():
    """Torre do Cisma, com a luz roxa subindo"""
    V = Volume((-.75, -.75, -1.05), (.75, .75, 1.10), .017); X, Y, Z = eixos_(V); r = np.hypot(X, Y); an = np.arctan2(Y, X); pf = np.interp(Z, [-1.0, -.80, -.70, .40, .50, .62], [.60, .52, .42, .32, .46, .46]); V.D = np.maximum((r - pf) * .9, np.maximum(Z - .62, -1.0 - Z)).astype(F); V.D = np.minimum(V.D, np.maximum(np.maximum(np.abs(r - .41) - .06, np.maximum(Z - .84, .56 - Z)), -np.cos(an * 7) * .12)).astype(F)
    for z in (-.34, .08): [V.caixa((math.sin(a) * .40, -math.cos(a) * .40, z), (.055, .20, .13), .02, .004, None, True) for a in (0,)]
    V.caixa((0, -.50, -.82), (.15, .30, .20), .05, .004, None, True); V.D += .010 * V.ruido(.10, 5, 3); objeto('torre', V.malha(), m_rocha('#2a2438', '#7a7098', '#e0d8ff', '#0a0614', esc=1.8)); objeto('luz', solta([placa(np.array([[(x, -.30, z + d) for x in (-.05, .05)] for d in (-.12, .12)]), .01) for z in (-.34, .08)] + [placa(np.array([[(x, -.36, z) for x in (-.14, .14)] for z in (-1.0, -.62)]), .01)]), m_luz('#a020ff', 1.5)); objeto('cristal', solta([poe(prisma(6, .10, .13, 0, .34, .54)[0], (x, y, .56), (0, g, 0)) for x, y, g in ((0, -.05, 0), (-.18, .10, -22), (.18, .10, 22))]), m_diamante('#2a0470', '#8a20ff', '#d8a0ff', .7), False); a = np.linspace(0, 2 * np.pi, 90); objeto('cisma', solta([poe(tubo_malha_([(math.cos(t) * .78, math.sin(t) * .78, 0) for t in a[8:-8] + r], [.008, .034, .040, .034, .008], 8), (0, 0, z), (g, g, 0)) for r, z, g in ((1.0, .20, 14), (3.6, -.36, -12))]), m_luz('#9a28ff', 1.2)); luz('POINT', (0, -.9, .4), (0, 0, 0), 10, '#a040ff', .2); fecha(1.35, cima=10)
def dg_cratera():
    """a cratera, acesa no fundo"""
    A = np.linspace(0, 2 * np.pi, 160); rs = np.random.RandomState(4); L = []; R = [(1.02, -.30), (.92, .04), (.80, .10), (.70, .02), (.66, -.16), (.54, -.20), (.50, -.38), (.38, -.42), (.33, -.62), (.0, -.66)]; P = np.array([[(math.cos(a) * r * (1 + .05 * math.sin(a * 5 + k) + .03 * math.sin(a * 11 + 2 * k)), math.sin(a) * r * (1 + .05 * math.sin(a * 5 + k)), z + .035 * math.sin(a * 7 + 1.7 * k)) for a in A] for k, (r, z) in enumerate(R[:-1])]); objeto('rocha', placa(P, .05), m_marmore('#1c1424', '#5a4466', '#0c0610', esc=1.2, quina='#b890c8', veios=.5)); objeto('lava', poe(disco_(.44, .02, 60), (0, 0, -.58)), m_luz('#ff2404', 1.4)); objeto('miolo', poe(bolota_(.17, 24, 16), (0, 0, -.46)), m_luz('#ffb030', 1.5)); luz('POINT', (0, -.02, -.20), (0, 0, 0), 5, '#ff3008', .12); fecha(.75, lado=0, cima=46)
def traje_(c0, c1, c2, sinal, gem):
    """manto num manequim, com o fecho do reino"""
    R = lambda t: .24 + .33 * min(1, t * 4.2) ** .55 + .15 * t; A = np.linspace(-np.pi * .5 + .16, 1.5 * np.pi - .16, 180); T = np.linspace(0, 1, 44); P = np.array([[(math.cos(a) * r, math.sin(a) * r * .74, .60 - 1.62 * t) for a, r in [(a, R(t) * (1 + .075 * min(1, t * 2) * math.sin(a * 12))) for a in A]] for t in T]); objeto('manto', placa(P, .04), m_tecido(c0, c1, c2, trama=34)); objeto('dentro', torno([(.0, -1.0), (.44, -1.0), (.42, -.2), (.34, .30), (.18, .56), (.0, .60)], 50), m_tecido('#08060c', '#241c34', '#5a4a80', trama=34)); ou = OURO_C()
    objeto('barra', solta([tubo_malha_([tuple(p) for p in P[-1]], [.050, .050], 8)] + [tubo_malha_([tuple(p) for p in P[:, k]], [.050, .050], 8) for k in (0, -1)]), ou); objeto('gola', solta([poe((bolota_(.15, 16, 12)[0] * np.array((1, .8, .75), F), bolota_(.15, 16, 12)[1], {'comp': np.zeros(len(bolota_(.15, 16, 12)[0]), F)}), (math.cos(a) * .37, math.sin(a) * .31, .53 - .06 * math.sin(a))) for a in np.linspace(-np.pi, np.pi, 17)]), m_marmore('#d8c8a0', '#ffffff', '#c8b080', esc=1, veios=.2)); sinal(ou); objeto('fecho', frente(gema(.14, .7, 8, .5), .44, 0, .38), gem, False); fecha(1.45, cima=6)
def tj_coroa(): traje_('#3a0408', '#c01c24', '#ff9080', lambda ou: objeto('coroa', solta([extruda(poli([(-.30, .66), (-.38, 1.02), (-.18, .86), (0, 1.10), (.18, .86), (.38, 1.02), (.30, .66)], 0, .01), .10, .03, .5, 1.2, .012)]), ou), m_pedra('#6a0410', '#ff2a3a', .9))
def tj_lua(): traje_('#1a0436', '#6a22b8', '#c890ff', lambda ou: objeto('lua', poe(infla(menos(bola2(0, 0, .92), bola2(.40, .20, .74)), .30, .26, 1, 1, .02), (0, 0, .94), (0, 0, 0), .32), m_prata('#9aa4c4', '#eef4ff', '#ffffff')), m_pedra('#1a0a6a', '#7a5aff', .9))
def tj_sol(): traje_('#7a3a04', '#f0a018', '#fff0a0', lambda ou: objeto('sol', solta([poe(bolota_(.19, 26, 18), (0, 0, .94))] + [poe(ponta((0, 0, .21), (0, 0, .40), .10, .06), (0, 0, .94), (0, g, 0)) for g in range(0, 360, 36)]), m_ouro('#d08010', '#ffd040', '#fff8c0', zinabre=0, rug=(.18, .30))), m_pedra('#7a3a04', '#ffb020', .9))


NOVOS = [k for k, v in list(globals().items()) if callable(v) and getattr(v, '__module__', '') == __name__ and k[:3] in ('ic_', 'inv', 'st_', 'slo', 'dg_', 'tj_')]
PECAS.update({k: globals()[k] for k in NOVOS})
if __name__ == '__main__':
    if arg('peca'): limpa(); PECAS[arg('peca')]()
    else: print(' '.join(NOVOS))
