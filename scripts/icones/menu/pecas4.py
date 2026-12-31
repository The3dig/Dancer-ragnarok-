# Quarta parte (31/12): botões refeitos depois que o Rone jogou com eles: "alguns ficaram simples demais aquele da agenda parece o Google", "o do relógio não dá pra
# saber o que é", "o ícone de opções também está estranho". A régua: quem nunca jogou entende o que abre? O 2 no nome é a segunda versão (sai no mesmo btn_).
from pecas3 import *
def folha_(larg=.74, alto=.92, giro=0, lugar=(0, 0, 0), curva_=.10):
    """folha de pergaminho rasgada na beira, um pouco enrolada em cima e embaixo"""
    u, t = np.linspace(-1, 1, 70), np.linspace(-1, 1, 90); U, T = np.meshgrid(u, t, indexing='ij'); X = U * larg * (1 + .025 * np.sin(T * 17) + .018 * np.sin(T * 41 + 1)); Z = T * alto * (1 + .02 * np.sin(U * 13 + 2) + .014 * np.sin(U * 37)); Y = -curva_ * np.clip(np.abs(T) - .72, 0, 1) * 6 * np.sign(1) + .03 * np.sin(U * 3 + T * 2); G = lambda m: poe(m, lugar, (0, giro, 0)); objeto('folha', G(com_uv(placa(np.stack([X, Y, Z], 2), .035))), PAPEL()); return G
def tarefas2():
    """tarefas do dia: a lista no pergaminho, com a espada atravessada e o lacre"""
    G = folha_(.80, .96, 6); m = m_liso('#3a2010', .8, 0, 0); ds = [(-.44, .52), (-.44, .20), (-.44, -.12)]
    objeto('linha', G(solta([placa(np.array([[(x, -.05, z + d) for x in np.linspace(-.30, .52 - .18 * k, 10)] for d in (-.036, .036)]), .012) for k, (_, z) in enumerate(ds)])), m)
    for (x, z), c in zip(ds, (('#6a0410', '#ff2a3a'), ('#0a3aa0', '#3aa0ff'), ('#0c5a14', '#40e058'))): objeto('gema', G(frente(gema(.115, .7, 6, .5), .06, x, z)), m_pedra(c[0], c[1], .9), False); objeto('aro', G(frente(aro((0, 0, 0), .125, .028), .055, x, z)), OURO_C())
    antes = set(bpy.data.objects); espada(38, -.24, m_lamina('#8a94a8', '#e4ecf8', '#ffffff', sujo='#2a3040'), OURO_C(), m_couro('#200608', '#7a161a', '#e06058'), m_luz('#ff1c10', 1.0))
    for o in set(bpy.data.objects) - antes: o.location = (.10, 0, -.10); o.scale = (1.16,) * 3
    objeto('fita', G(solta([placa(np.array([[(-.38 + dx * t + w, -.07 - .02 * t, -.52 - .40 * t) for w in (-.075, 0, .075)] for t in np.linspace(0, 1, 8)]), .018) for dx in (-.16, .12)])), VERMELHO()); objeto('selo', G(solta([pinga(.27, -.08, -.38, -.46), frente(aro((0, 0, 0), .15, .025), .175, -.38, -.46)])), m_cera('#6a0408', '#e01c1c', '#2a0204')); fecha(1.35, lado=-10, cima=4)
def fogos_(c, x, z, r, y=.45, n=14, sem=1):
    q = np.random.RandomState(sem); L = []
    for k in range(n): a = 2 * np.pi * k / n + q.uniform(-.1, .1); r1 = r * q.uniform(.75, 1.05); L += [ponta((x + math.cos(a) * r1 * .30, y, z + math.sin(a) * r1 * .30), (x + math.cos(a) * r1 * .92, y, z + math.sin(a) * r1 * .92), .030, .030), poe(bolota_(.045, 8, 6), (x + math.cos(a) * r1, y, z + math.sin(a) * r1))]
    objeto('fogos', solta(L), m_luz(c, 1.3)); objeto('miolo', poe(bolota_(.05, 10, 8), (x, y, z)), m_luz('#fff0c0', 1.5))
def agenda2():
    """agenda de eventos: a tenda da festa, os fogos no céu e o reloginho da hora marcada"""
    n = 10; A = np.linspace(0, 2 * np.pi, n * 10 + 1); r_ = lambda t: .06 + .80 * t ** .82; P = np.array([[(math.cos(a) * r_(t), math.sin(a) * r_(t), .62 - .78 * t ** 1.25) for a in A] for t in np.linspace(0, 1, 24)])
    for k in range(n): j = slice(k * 10, k * 10 + 11); objeto('gomo', placa(P[:, j], .035), m_tecido('#4a0408', '#c01018', '#f05848', trama=26) if k % 2 else m_tecido('#8a6028', '#f0c878', '#ffe8b0', trama=26))
    B = lambda t, a: (math.cos(a) * (.84 - .06 * t), math.sin(a) * (.84 - .06 * t), -.16 - .20 * t * (.55 + .45 * abs(math.cos(a * n / 2)))); objeto('babado', placa(np.array([[B(t, a) for a in A] for t in np.linspace(0, 1, 6)]), .03), m_ouro('#9a5608', '#ffb428', '#ffe89a', zinabre=0, rug=(.35, .55)))
    for k in range(n):
        a0, a1 = A[k * 10], A[k * 10 + 10]
        if -2.05 < (a0 + a1) / 2 - 2 * np.pi * ((a0 + a1) / 2 > np.pi) < -1.09: continue
        objeto('pano', placa(np.array([[(math.cos(a) * .72, math.sin(a) * .72, -.20 - .66 * t) for a in np.linspace(a0, a1, 8)] for t in np.linspace(0, 1, 6)]), .03), m_tecido('#4a0408', '#b01018', '#f05848', trama=26) if k % 2 else m_tecido('#8a6028', '#f0c878', '#ffe8b0', trama=26))
    ou = OURO_C(); objeto('dentro', poe(tubo_([(0, 0, 0), (0, 0, .62)], [.66, .66], 30, 2), (0, 0, -.86)), m_liso('#1c0a04', .9, 0, 0)); objeto('luzinha', poe(bolota_(.13, 14, 10), (0, -.60, -.52)), m_luz('#ffb040', 1.6)); objeto('poste', solta([tubo_([(math.cos(a) * .76, math.sin(a) * .76, -.90), (math.cos(a) * .76, math.sin(a) * .76, -.18)], [.045, .045], 8, 2) for a in (-2.10, -1.04)] + [tubo_([(0, 0, .56), (0, 0, 1.12)], [.032, .028], 8, 2), poe(bolota_(.07, 14, 10), (0, 0, .62))]), ou); u = np.linspace(0, 1, 14); objeto('flamula', placa(np.array([[(.02 + .56 * q, .03 * math.sin(q * 7), 1.10 - b * .30 * (1 - .8 * q) - .11 * q) for q in u] for b in np.linspace(0, 1, 5)]), .02), VERMELHO())
    antes = set(bpy.data.objects); [espada(g, .5 + g * .002, m_lamina('#8a94a8', '#e4ecf8', '#ffffff', sujo='#2a3040'), OURO_C(), m_couro('#200608', '#7a161a', '#e06058'), m_luz('#ff1c10', 1.0)) for g in (-46, 46)]
    for o in set(bpy.data.objects) - antes: o.location = (0, .55, .22); o.scale = (1.16,) * 3
    fogos_('#ffa010', -.44, 1.06, .27, .75, 13, 1); fogos_('#20b0ff', .62, 1.10, .24, .75, 12, 2); fogos_('#40f050', -1.02, .20, .20, .75, 11, 3)
    y = lambda m, d: poe(m, (.60, -.92 - d * .42, -.60), (90, 0, 0), .42); objeto('caixa', solta([y(disco_(.88, .10, 60), 0), y(aro((0, 0, 0), .86, .13, 'z', 60, 12), .08)]), ou); objeto('face', com_uv(y(disco_(.80, .04, 60), .085)), MARFIM()); objeto('ponteiro', solta([y(poe(tubo_([(0, 0, .16), (0, .58, .16)], [.085, .06], 6, 2), (0, 0, 0)), 0), y(poe(tubo_([(0, 0, .16), (.40, -.10, .16)], [.095, .07], 6, 2), (0, 0, 0)), 0)]), m_liso('#1a0c08', .5, 0, .2)); fecha(1.05, lado=0, cima=8)
def mais2():
    """MAIS escrito em ouro, com a engrenagem das opções em cima"""
    ou = m_ouro('#b06a10', '#ffbe3c', '#fff4c0', zinabre=0, rug=(.16, .28)); m = letras('MAIS', FONTE, 1.0, .13, .024, ou, (0, 0, 0), .92); m.matrix_world = mathutils.Matrix.Translation((0, -.05, -.46)) @ mathutils.Matrix.Diagonal((.90, 1, 1.42, 1)) @ m.matrix_world; fg = lambda X, Z: (lambda r, a: np.maximum((r - (.31 + .10 * np.clip(np.cos(a * 8) * 2.2 + .3, 0, 1))) * .86, .13 - r))(np.hypot(X, Z - .58), np.arctan2(Z - .58, X)); objeto('roda', extruda(fg, .12, .035, .6, 1.05, .010), ou); objeto('aro', frente(aro((0, 0, 0), .165, .035), .11, 0, .58), ou); objeto('gema', solta([poe(gema(.15, .8, 8, .5), (0, -.10, .58), (90, 0, 0))]), m_pedra('#046a4a', '#20ffb0', 1.0), False); brilha(1.5); SAI(lado=-6, cima=4)



# ---------------------------------------------------------------- os que ficaram simples demais: agora com cena
def chat2():
    """conversa: o Kravenox falando, com o balão de pergaminho escrito"""
    heroi('evolucoes/03-espinhos-aflorados', (-.50, .10, -.98), 26, 1.30, ('Icosphere', 'asas'), .58, 1.25); P = cont([(-.06, .78), (-.02, 1.16), (.50, 1.22), (1.12, 1.16), (1.18, .78), (1.12, .36), (.60, .30), (.34, .30), (-.02, .06), (.10, .34), (-.02, .42)], 5); f = lambda X, Z: sd_poly(X, Z, P); objeto('borda', extruda(f, .09, .04, 1.25, 1.30, .014, 0, -.55), OURO_C()); objeto('balao', com_uv(extruda(lambda X, Z: f(X, Z) + .075, .12, .04, 1.25, 1.30, .014, 0, -.56)), PAPEL()); objeto('letra', solta([placa(np.array([[(x, -.70, z + d) for x in np.linspace(.16, x1, 8)] for d in (-.045, .045)]), .014) for z, x1 in ((1.00, .98), (.78, 1.0), (.56, .70))]), m_liso('#3a2010', .8, 0, 0)); luz('AREA', (-2.0, -4, 3), (0, 0, .2), 160, '#fff0dc', 2.0); fecha(1.1, lado=0, cima=4)
def evo2():
    """evoluir: a estrela com asas de ouro, subindo"""
    objeto('estrela', poe(estrela(5, .66, .31, .30), (0, -.10, .16)), m_liquido('#b05c02', '#ffbe1c', .22, 2.0, .22, '#ffe890'), False); objeto('gema', poe(gema(.16, .8, 8, .5), (0, -.36, .16), (90, 0, 0)), m_diamante('#0a3aa0', '#3aa8ff', '#e0f8ff', .6), False); objeto('aro', poe(aro((0, 0, 0), .165, .038), (0, -.31, .16), (90, 0, 0)), OURO_C()); ou = m_ouro('#b06a10', '#ffd060', '#fff4c0', zinabre=0, rug=(.20, .36))
    for s_ in (-1, 1): objeto('asa', solta([infla(poli(cont([(s_ * .16, .10 - k * .13), (s_ * (.52 - .02 * k), .46 - k * .16), (s_ * (1.10 - .13 * k), .86 - k * .34), (s_ * (.92 - .12 * k), .36 - k * .28), (s_ * .40, -.02 - k * .15)], 6)), .07, .10, 1.2, 1.0, .014, .06 - .05 * k) for k in range(4)]), ou)
    objeto('degrau', solta([extruda(lambda X, Z, w=w, z=z: sd_caixa(X, Z, 0, z, w, .085, .03), .22 + .05 * k, .03, 1.0, 1.1, .014) for k, (w, z) in enumerate(((.36, -.56), (.58, -.76), (.80, -.96)))]), m_marmore('#3c4a80', '#9ab0e8', '#202a50', veios=.3)); fecha(1.2, lado=-8, cima=6)
def help2():
    """ajuda: a placa de madeira na estrada, com a interrogação de ouro e a lanterna"""
    objeto('poste', solta([tubo_([(0, .10, -1.05), (.02, .10, 0), (0, .10, .98)], [.11, .10, .085], 10, 4)]), MADEIRA(2.0)); V = Volume((-.95, -.25, -.62), (.95, .25, .95), .016); [V.caixa((rs4.uniform(-.03, .03), 0, z), (.82, .085, .205), .03, .006) for z in (.62, .20, -.22)]; objeto('tabua', V.malha(), m_madeira('#4a2610', '#b0703a', '#ffd090', 1.4, 0)); objeto('prego', solta([poe(bolota_(.045, 12, 8), (x, -.10, z)) for x in (-.70, .70) for z in (.62, .20, -.22)]), ACO()); ou = OURO_C(); G = lambda m: poe(m, (0, -.18, .24), (0, 0, 0), .58); objeto('sinal', G(solta([tubo_([(-.44, 0, .42), (-.36, 0, .74), (0, 0, .92), (.38, 0, .74), (.42, 0, .40), (.16, 0, .12), (.02, 0, -.10), (.02, 0, -.32)], [.16, .18, .19, .19, .19, .18, .175, .16], 20, 12), poe(bolota_(.175, 22, 14), (-.44, 0, .42)), poe(bolota_(.16, 22, 14), (.02, 0, -.32)), poe(bolota_(.21, 26, 18), (.02, 0, -.72))])), ou); L = (.72, -.20, -.72); objeto('ferro', poe(solta([torno([(0, -.22), (.16, -.22), (.17, -.17), (0, -.17)], 20, n=1), torno([(0, .15), (.18, .15), (.08, .28), (0, .32)], 20, n=1), poe(aro((0, 0, 0), .07, .022, 'y'), (0, 0, .38))] + [tubo_([(math.cos(q) * .14, math.sin(q) * .14, -.2), (math.cos(q) * .14, math.sin(q) * .14, .16)], [.018, .018], 6, 2) for q in np.arange(5) * 1.257]), L, (0, 0, 0), 1.25), OURO_C()); objeto('luzinha', poe(bolota_(.13, 14, 10), L), m_luz('#ffa020', 1.8)); fecha(1.4, lado=-14, cima=6)
rs4 = np.random.RandomState(4)
def auto2():
    """caça automática: a espada girando sozinha, com as setas em volta e a caveira de alvo"""
    f = lambda s_: (lambda X, Z: (lambda r, a: np.maximum(np.abs(r - .86) - .085, np.maximum(-(a - 24), a - 150) * .013))(np.hypot(X, Z), np.degrees(np.arctan2(Z, X)))); c = lambda a, r: (math.cos(math.radians(a)) * r, math.sin(math.radians(a)) * r); T = poli([c(30, .62), c(30, 1.12), c(-4, .88)])
    for s_ in (0, 180): objeto('seta', poe(extruda(uni(f(0), T), .09, .04, 1.2, 1.2, .013), (0, .10, 0), (0, s_, 0)), OURO_C())
    caveira((0, .02, -.02), (0, 0, 0), .52, m_osso_velho('#6a6058', '#e0d4bc', '#ffffff', '#120818', aceso=('#ff3010', 5.0)), .0135); antes = set(bpy.data.objects); espada(44, -.55, m_lamina('#8a94a8', '#e4ecf8', '#ffffff', sujo='#2a3040'), OURO_C(), m_couro('#200608', '#7a161a', '#e06058'), m_luz('#ff1c10', 1.0))
    for o in set(bpy.data.objects) - antes: o.location = (0, 0, .02); o.scale = (.98,) * 3
    fecha(1.3, lado=-6, cima=4)
def trocar2():
    """troca: a poção e a espada trocando de lugar"""
    for s_, z in ((1, .72), (-1, -.74)): a = np.linspace(math.radians(158), math.radians(34), 26); P = [(s_ * math.cos(t) * .82, -.05, s_ * (math.sin(t) * .52) + (.30 if s_ > 0 else -.30)) for t in a]; e = np.array(P[-1]) - np.array(P[-2]); e /= np.linalg.norm(e); objeto('seta', solta([tubo_malha_(P, [.05, .085, .095, .095, .09], 12), ponta(tuple(np.array(P[-1]) - e * .10), tuple(np.array(P[-1]) + e * .32), .24, .12, exp=2.0, afina=1.0)]), OURO_C())
    k = set(bpy.data.objects); frasco_('#4a0008', '#f0142c', '#ffd0d0')
    for o in set(bpy.data.objects) - k:
        if o.type == 'MESH': o.location = (-.52, -.1, -.02); o.scale = (.50,) * 3
    k = set(bpy.data.objects); espada(0, 0, m_lamina('#8a94a8', '#e4ecf8', '#ffffff', sujo='#2a3040'), OURO_C(), m_couro('#0c1a3c', '#24499a', '#8ab0f0'), m_luz('#2080ff', 1.0))
    for o in set(bpy.data.objects) - k: o.location = (.56, -.1, .0); o.scale = (.62,) * 3
    fecha(1.25, lado=-4, cima=4)
def tela2():
    """tamanho da tela: o quadro de ouro com o reino dentro e as setas abrindo"""
    q = lambda X, Z: sd_caixa(X, Z, 0, 0, .74, .54, .06); objeto('quadro', extruda(menos(q, lambda X, Z: sd_caixa(X, Z, 0, 0, .60, .40, .03)), .10, .04, .9, .7, .012), OURO_C()); objeto('ceu', extruda(lambda X, Z: sd_caixa(X, Z, 0, 0, .62, .42, .02), .02, .01, .8, .6, .014, 0, .05), m_liquido('#2a0a5a', '#c060a0', .30, 1.2, .5)); objeto('sol', frente(disco_(.12, .015, 30), -.0, .24, .14), m_luz('#ffd060', 1.4)); objeto('serra', extruda(poli([(-.62, -.42), (-.62, -.02), (-.40, .16), (-.20, -.08), (.04, .10), (.26, -.12), (.46, .02), (.62, -.10), (.62, -.42)]), .03, .01, .8, .6, .014, 0, .015), m_liso('#1a2a5a', .7, 0, .1)); objeto('torre', extruda(uni(poli([(-.16, -.42), (-.16, .06), (-.22, .06), (-.22, .16), (.06, .16), (.06, .06), (.0, .06), (.0, -.42)]), poli([(-.24, .16), (-.08, .36), (.08, .16)])), .05, .015, .8, .6, .012, 0, -.02), PEDRA(2)); S = []
    for sx in (-1, 1):
        for sz in (-1, 1): a = math.degrees(math.atan2(sz, sx)); S.append(poe(extruda(poli([(.0, -.075), (.20, -.075), (.20, -.19), (.46, 0), (.20, .19), (.20, .075), (.0, .075)]), .08, .03, .6, .3, .011), (sx * .62, -.16, sz * .46), (0, -a, 0)))
    objeto('seta', solta(S), m_ferro('#1c5a8a', '#4ac0ff', '#e0f8ff', rug=(.18, .34))); fecha(1.35, lado=-8, cima=6)
def skill2():
    """habilidades: a garra de ouro segurando o fogo azul, com o raio saindo"""
    objeto('orbe', poe(bolota_(.44, 46, 30), (0, 0, .10)), m_liquido('#0428a0', '#28b0ff', .55, 2.0, .05, '#e0faff')); objeto('astro', poe(estrela(4, .30, .09, .07), (0, -.44, .12)), m_luz('#e8ffff', 1.8), False); ou = OURO_C(); objeto('garra', solta([tubo_([(math.cos(a) * .10, math.sin(a) * .10, -.62), (math.cos(a) * .50, math.sin(a) * .50, -.32), (math.cos(a) * .58, math.sin(a) * .58, .08), (math.cos(a) * .36, math.sin(a) * .36, .46)], [.09, .095, .075, .010], 12, 12) for a in (-2.55, -1.57, -.59, .9, 2.2)] + [torno([(0, -1.10), (.10, -1.10), (.13, -.92), (.10, -.80), (.17, -.70), (.15, -.58), (0, -.54)], 30, n=4)]), ou); objeto('gema', frente(gema(.09, .8, 8, .5), .15, 0, -.68), m_pedra('#6a0410', '#ff2a3a', .9), False)
    for x, z, h, w, k in ((0, .52, .62, .20, 3), (-.34, .34, .46, .14, 5), (.34, .34, .46, .14, 8)): objeto('fogo', chama(h, w, k, (x, .06, z)), m_chama('#e0ffff', '#28a8ff', '#1020b0', 1.8, .3))
    for s_ in (-1, 1): objeto('raio', infla(poli([(s_ * (.62 + a), b) for a, b in ((.0, .10), (.30, .34), (.22, .06), (.46, .10), (.16, -.30), (.22, -.04), (.02, -.08))]), .06, .08, 1.15, .6, .012, -.05), m_liquido('#c08000', '#ffd020', .5, 2, .2, '#fff0a0'))
    fecha(1.05, lado=-6, cima=6)
CB_ = (np.array([(a, b, c) for a in (-.5, .5) for b in (-.5, .5) for c in (-.5, .5)], F), np.array([(0, 1, 3), (0, 3, 2), (4, 6, 7), (4, 7, 5), (0, 4, 5), (0, 5, 1), (2, 3, 7), (2, 7, 6), (0, 2, 6), (0, 6, 4), (1, 5, 7), (1, 7, 3)]))
bl_ = lambda p, t: (CB_[0] * np.array(t, F) + np.array(p, F), CB_[1], {'comp': np.zeros(8, F)})
def loja2():
    """loja: o baú aberto com o diamante e o ouro"""
    V = Volume((-1.05, -.75, -.92), (1.05, .75, .10), .017); V.caixa((0, 0, -.52), (.86, .54, .34), .05, .01); V.caixa((0, 0, -.20), (.74, .42, .20), .03, .01, None, True); objeto('caixa', V.malha(), m_madeira('#3a180a', '#8a4a22', '#e8a868', 1.8, 0)); a = np.linspace(0, np.pi, 30); X = np.linspace(-.86, .86, 24); T = lambda m: poe(m, (0, .54, -.18), (-62, 0, 0)); objeto('tampa', T(placa(np.array([[(x, -.54 - math.cos(t) * .54, math.sin(t) * .44) for x in X] for t in a]), .07)), m_madeira('#3a180a', '#8a4a22', '#e8a868', 1.8, 0)); ou = OURO_C(); L = []
    for x in (-.80, -.40, .40, .80): L += [bl_((x, -.575, -.52), (.14, .05, .66)), T(placa(np.array([[(x + d, -.54 - math.cos(t) * .59, math.sin(t) * .49) for d in (-.07, .07)] for t in a]), .035))]
    L += [bl_((0, -.585, z0), (1.76, .05, .11)) for z0 in (-.24, -.81)]; objeto('ouro', solta(L), m_ouro('#b06a10', '#ffbe3c', '#fff0b0', zinabre=0, rug=(.52, .66)), False); q = np.random.RandomState(3); objeto('moeda', solta([poe(torno([(0, -.022), (.13, -.022), (.135, 0), (.13, .022), (0, .022)], 24, n=2), (q.uniform(-.68, .68), q.uniform(-.40, .30), -.22 + q.uniform(0, .16)), (q.uniform(-40, 40), q.uniform(-40, 40), 0)) for _ in range(60)]), m_ouro('#9a5404', '#ffb820', '#ffe890', zinabre=0, rug=(.25, .4)))
    k = set(bpy.data.objects); n = 8; R = [(.56, .40), (.80, .24), (1.0, .02), (.62, -.42)]; V_ = [np.stack([np.cos(b) * r, np.sin(b) * r, 0 * b + z], 1) for j, (r, z) in enumerate(R) for b in [np.linspace(0, 2 * np.pi, n, endpoint=False) + (j % 2) * np.pi / n + .2]]; v = np.concatenate(V_ + [[(0, 0, .40)], [(0, 0, -.98)]]); f = []
    for i in range(3):
        for j in range(n): p, r = i * n + j, i * n + (j + 1) % n; s_ = (i + 1) * n + (j if i % 2 == 0 else (j + 1) % n); s2 = (i + 1) * n + ((j + 1) % n if i % 2 == 0 else (j + 2) % n); f += [(p, s_, r), (r, s_, s2)]
    f += [(4 * n, j, (j + 1) % n) for j in range(n)] + [(4 * n + 1, 3 * n + (j + 1) % n, 3 * n + j) for j in range(n)]; objeto('pedra', poe((v.astype(F), np.array(f), {'comp': np.zeros(len(v), F)}), (0, -.10, .34), (14, -8, 0), .56), m_diamante('#042a86', '#1a94ea', '#d4f6ff', .5), False); fecha(1.25, lado=-10, cima=16)
def manual2():
    """Livro do Colecionador: o livro aberto com os achados saindo dele"""
    manual_ = PECAS['manual']; k = set(bpy.data.objects); h = lambda u: .30 * (1 - np.exp(-u * 8)) * (1 - .52 * u); u = np.linspace(0, 1, 40); L = []
    for s_ in (-1, 1): P = np.array([[(s_ * (.02 + .94 * q), y, float(h(q)) + .02) for q in u] for y in np.linspace(-.62, .62, 20)]); L.append(com_uv(placa(P if s_ > 0 else P[:, ::-1], .10, avesso=1.6)))
    objeto('folhas', poe(solta(L), (0, 0, -.72)), PAPEL()); V = Volume((-1.14, -.80, -.30), (1.14, .80, .06), .016); [V.caixa((s_ * .52, 0, -.14), (.52, .72, .045), .03, .02) for s_ in (-1, 1)]; objeto('capa', poe(V.malha(), (0, 0, -.72)), m_couro('#2a0c06', '#8a3a18', '#f0a060', (.36, .6))); ou = OURO_C()
    c = objeto('chapeu', poe(solta([torno([(.0, .56), (.16, .50), (.27, .26), (.30, .04), (.56, -.02), (.58, -.07), (.30, -.06), (.0, -.06)], 50, n=4)]), (-.50, -.05, .10), (0, 10, 0)), m_tecido('#1a0636', '#6a22b8', '#c890ff', trama=30)); objeto('faixa', poe(aro((0, 0, 0), .298, .045), (-.50, -.05, .15), (0, 10, 0)), ou); G = lambda m: poe(m, (.52, -.08, .22), (0, 14, 0), .58); objeto('borda', G(extruda(lambda X, Z: sd_caixa(X, Z, 0, 0, .46, .72, .08), .040, .015, .6, .8, .012)), ou); objeto('carta', G(extruda(lambda X, Z: sd_caixa(X, Z, 0, 0, .38, .64, .05), .052, .012, .6, .8, .012)), m_liso('#8a0c1c', .25, 0, 1.0)); objeto('sinal', G(poe(estrela(5, .28, .13, .06), (0, -.06, 0))), ou, False)
    m, E = prisma(6, .13, .17, 0, .42, .62, gira=.3); objeto('cristal', poe(m, (.0, -.12, .42)), m_diamante('#046a3a', '#18d878', '#c0ffe0', .5), False); [objeto('brilho', poe(estrela(4, r, r * .26, r * .2), (x, -.3, z)), m_luz('#ffd860', 1.4), False) for x, z, r in ((-.14, -.06, .10), (.16, .20, .07), (-.86, .56, .09), (.90, .82, .08))]; fecha(1.3, lado=-4, cima=16)
def stat2():
    """atributos: a força, a vida e a magia juntas"""
    antes = set(bpy.data.objects); espada(-34, .20, m_lamina('#8a94a8', '#e4ecf8', '#ffffff', sujo='#2a3040'), OURO_C(), m_couro('#200608', '#7a161a', '#e06058'), m_luz('#ff1c10', 1.0)); cajado_(34, .26)
    for o in set(bpy.data.objects) - antes:
        if o.type == 'MESH': o.location = (0, 0, .10)
    objeto('coracao', coracao((0, -.24, -.08), (0, 0, 0), .66, .017), RUBI()); fecha(1.2, lado=-6, cima=6)


NOVOS4 = [k for k, v in list(globals().items()) if callable(v) and getattr(v, '__module__', '') == __name__ and k.endswith('2')]
PECAS.update({k: globals()[k] for k in NOVOS4})
if __name__ == '__main__':
    if arg('peca'): limpa(); PECAS[arg('peca')]()
    else: print(' '.join(NOVOS4))
