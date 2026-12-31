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


NOVOS4 = [k for k, v in list(globals().items()) if callable(v) and getattr(v, '__module__', '') == __name__ and k.endswith('2')]
PECAS.update({k: globals()[k] for k in NOVOS4})
if __name__ == '__main__':
    if arg('peca'): limpa(); PECAS[arg('peca')]()
    else: print(' '.join(NOVOS4))
