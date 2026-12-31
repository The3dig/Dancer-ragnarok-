# Os ícones do menu, esculpidos no nosso estúdio (31/12/2026). O Rone: "esses foram feitos no Gemini pode revisar todos e deixar no seu padrão".
#   KIT=/caminho/kit-kravenox python3 pecas.py --peca=bag --saida=/tmp/e/bag.png [--px=640 --am=32]      sem --peca, lista todas
# KIT é a pasta kit-kravenox do kravenox-jogar (ramo claude/project-thread-9p425r): de lá vêm a luz, os metais, o couro e os heróis em 3D.
# Depois: python3 acaba.py /tmp/e (moldura, fundo, 128 px e webp em 3d/arte/ui/). Regra: uma forma só, luz forte, entender em 32 pixels.
import os, sys
KIT = os.environ.get('KIT', '/tmp/kit/kit-kravenox'); sys.path.insert(0, KIT + '/reliquias/fonte')
from rbase import *
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from formas2d import *
FONTE = os.environ.get('FONTE', '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf')
SAI = lambda **k: foto(arg('saida'), **{'folga': 1.04, 'expo': .20, **k})
def brilha(k=1.2, b='#c2d8ff', b2='#ffd9a0', **q): vitrine((0, 0, 0), 1.1, k, c_borda=b, c_borda2=b2, mundo='#2c344c', f_mundo=.70, **q)


# ---------------------------------------------------------------- a moldura (uma só, para todos)
def moldura():
    """aro de ouro velho, de cantos redondos como o botão do jogo"""
    n = 64; R, q = .60, 2.0; c = q / 2 - R; A = []
    for (sx, sz, g) in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)): A += [(sx * c, sz * c, math.radians(g + t)) for t in np.linspace(0, 90, n)]
    pf = [(0, 0), (.004, .045), (-.022, .075), (-.050, .070), (-.062, .048), (-.072, .050), (-.086, .034), (-.092, 0)]      # o corte do aro: (para dentro, para a frente), com um friso
    P = np.array([[(x + math.cos(a) * (R + d), -h, z + math.sin(a) * (R + d)) for x, z, a in A] for d, h in pf]); v, f, at = pano(P, fecha=True); objeto('aro', (v, fora(v, f) if False else f[:, ::-1], at), m_ouro('#7a4e18', '#e0a848', '#fff0c0', zinabre=.05, rug=(.18, .34)))
    brilha(1.25, b='#ffe6b8'); s = bpy.context.scene; cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = 2.02; o = bpy.data.objects.new('cam', cam); s.collection.objects.link(o); fotografa(arg('saida'), int(arg('px', '512')), int(arg('px', '512')), (0, 0, 0), 2.02, int(arg('am', '32')), 0, 0, .45, 'AgX')


# ---------------------------------------------------------------- heróis de verdade, os do jogo
def heroi(pasta, lugar=(0, 0, 0), giro=0, esc=1.0, tira=('Icosphere',), rug=.5, acende=1.0):
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{KIT}/{pasta}/modelo.glb'); N = [o for o in bpy.data.objects if o not in antes]
    for o in list(N):
        if any(o.name.startswith(t) for t in tira): N.remove(o); bpy.data.objects.remove(o)
    a = next(o for o in N if o.type == 'ARMATURE')
    if a.animation_data: a.animation_data.action = None; [setattr(t, 'mute', True) for t in a.animation_data.nla_tracks]
    base = bpy.data.objects.new('base', None); bpy.context.scene.collection.objects.link(base); base.location, base.rotation_euler, base.scale = lugar, (0, 0, math.radians(giro)), (esc,) * 3
    for o in N:
        if o.parent is None: o.parent = base
        if o.type == 'MESH':
            for m in o.data.materials:
                for no in m.node_tree.nodes:
                    if no.type == 'BSDF_PRINCIPLED': no.inputs['Emission Strength'].default_value *= acende; [m.node_tree.links.remove(l) for l in list(no.inputs['Roughness'].links)]; no.inputs['Roughness'].default_value = rug
    return a


def gira_osso(a, nome, graus): b = a.pose.bones[nome]; b.rotation_mode = 'XYZ'; b.rotation_euler = [math.radians(g) for g in graus]


def grupo():
    """três dos nossos heróis, lado a lado: Kravenox na frente, Thornox e Lyra atrás"""
    heroi('evolucoes/03-espinhos-aflorados', (0, -.75, .05), 0, .80, ('Icosphere', 'asas'), .58, 1.25); heroi('herois/thornox/03-luz-renascida', (-.42, .10, .54), 8, .74, ('Icosphere', 'cajado', 'asas'), .5); ly = heroi('herois/lyra/03-barreira-de-memorias', (.40, .06, .50), -8, .82, ('Icosphere', 'cristal'), .6); [gira_osso(ly, o, g) for o, g in (('braco_d', (-70, 0, 0)),)]
    A = (0, 0, 1.35); luz('AREA', (-2.2, -4.4, 4.2), A, 270, '#fff0dc', 2.2); luz('AREA', (2.6, -4.6, 1.6), A, 130, '#cfdcff', 3.0); luz('AREA', (0, 2.6, 4.2), A, 420, '#ffe0b0', 2.0); luz('AREA', (3.8, 1.8, 2.2), A, 520, '#8fc0ff', 1.6); luz('AREA', (-3.8, 1.8, 2.0), A, 560, '#ffb060', 1.6); luz('AREA', (0, -3.0, -.6), A, 60, '#ff9a60', 2.4)
    w = bpy.data.worlds.new('mundo'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = cor('#3a4668'); w.node_tree.nodes['Background'].inputs[1].default_value = .7
    fotografa(arg('saida'), int(arg('px', '640')), int(arg('px', '640')), (0, 0, 1.33), 1.68, int(arg('am', '32')), 0, 6, .35, 'Khronos PBR Neutral')


# ---------------------------------------------------------------- objetos
def m_couro_claro(c0='#24100a', c1='#7a3c18', quina='#e0a060'): return m_couro(c0, c1, quina, (.36, .60))
def fivela(p, l=.085, g=.020): return [tubo_malha_([(p[0] + x * l, p[1], p[2] + z * l * .9) for x, z in ((-1, -.8), (-.8, -1), (.8, -1), (1, -.8), (1, .8), (.8, 1), (-.8, 1), (-1, .8), (-1, -.8))], [g, g], 8), tubo_([(p[0], p[1] - .01, p[2] - l * .8), (p[0], p[1] - .02, p[2] + l * .8)], [g * .7, g * .7], 7, 4)]


def bag():
    """mochila de aventureiro: couro, coberta enrolada em cima, bolso e fivelas de ouro"""
    V = Volume((-.95, -.75, -.95), (.95, .60, .80), .014); V.caixa((0, .02, -.18), (.50, .30, .62), .20, .02); V.bola((0, -.06, -.40), (.56, .38, .42), .16); [V.caixa((.60 * l, -.02, -.44), (.15, .22, .28), .10, .02) for l in (-1, 1)]; V.D += .026 * V.ruido(.20, 3, 4); objeto('corpo', V.malha(), m_couro_claro())
    V = Volume((-.80, -.80, -.85), (.80, .50, .75), .014); V.caixa((0, -.42, -.52), (.33, .12, .23), .09, .02); V.D += .018 * V.ruido(.14, 5, 4); objeto('bolso', V.malha(), m_couro_claro('#2c140a', '#8a4a1e', '#f0b878'))
    V = Volume((-.80, -.80, -.45), (.80, .60, .75), .014); V.caixa((0, -.03, .26), (.57, .41, .30), .20, .02); V.caixa((0, .18, -.14), (.9, .42, .32), .02, .02, None, True); V.D += .024 * V.ruido(.20, 8, 4); objeto('aba', V.malha(), m_couro_claro('#2a120a', '#904c1e', '#f0b470'))
    objeto('costura', solta([tubo_([(-.45 + .04 * k, -.452, -.02 + .0 * k), (-.43 + .04 * k, -.458, -.02)], [.008, .008], 5, 3) for k in range(24)]), m_liso('#e8c890', .7, 0, 0))
    objeto('correia', solta([placa(np.array([[(x + d, y, z) for d in (-.055, -.02, .02, .055)] for y, z in ((-.05, .585), (-.36, .54), (-.460, .36), (-.470, .10), (-.475, -.12), (-.47, -.20))]), .022) for x in (-.27, .27)] + [placa(np.array([[(d, y, z) for d in (-.05, 0, .05)] for y, z in ((-.555, -.34), (-.565, -.50), (-.56, -.60))]), .02)]), m_couro('#1c0c06', '#4c2812', '#b08050'))
    objeto('ouro', solta(fivela((-.27, -.505, .02)) + fivela((.27, -.505, .02)) + fivela((0, -.592, -.46), .075, .018)), m_ouro('#8a4e0c', '#f0a424', '#ffe48a', zinabre=0, rug=(.20, .36)))
    a = np.linspace(0, 2 * np.pi * 3.2, 200); r = .195 - .045 * a / (2 * np.pi); X = np.linspace(-.62, .62, 40); P = np.stack([np.broadcast_to(X[:, None], (40, 200)), np.broadcast_to(np.cos(a) * r, (40, 200)), .76 + np.broadcast_to(np.sin(a) * r, (40, 200))], 2); P = P + .008 * np.sin(X[:, None, None] * 26); objeto('coberta', pano(P), m_tecido('#2a0608', '#8e1a1a', '#e0704c', trama=36)); objeto('laco', solta([tubo_malha_([(x, math.cos(t) * .212, .76 + math.sin(t) * .212) for t in np.linspace(0, 2 * np.pi, 40)], [.026, .026], 8) for x in (-.27, .27)]), m_couro('#1c0c06', '#4c2812', '#b08050'))
    brilha(1.35); SAI(lado=-20, cima=12)


def espada(g, y, lam, guarda, punho, gem):
    W = lambda t: .135 * (1 - .10 * t) * min(1, max(0, (1 - t) / .16)) ** .75 + .001; p = lambda M: poe(poe(M, (0, 0, -.62)), (0, y, -.06), (0, g, 0)); objeto('lamina', p(lamina_reta(1.55, W, .10, 300, 30, .34, .40)), lam)
    G = [ponta((0, 0, 0), (l * .37, 0, .08), .085, .060, (0, 0, -.06), (0, -1, 0), 16, 16, 1.2, .6) for l in (-1, 1)] + [poe(bolota_(.075, 18, 14), (0, 0, -.44)), poe(bolota_(.045, 16, 12), (l * .36, 0, .085)) if False else poe(aro((0, 0, 0), .052, .020), (0, 0, -.36)), poe(aro((0, 0, 0), .052, .022), (0, 0, -.06))] + [poe(bolota_(.044, 16, 12), (l * .37, 0, .08)) for l in (-1, 1)]; objeto('guarda', p(solta(G)), guarda); objeto('punho', p(solta([tubo_malha_([(math.cos(t * 9) * .040, math.sin(t * 9) * .040, -.36 + .30 * t / 6.28) for t in np.linspace(0, 6.28, 260)], [.018, .018], 6), tubo_([(0, 0, -.38), (0, 0, -.04)], [.044, .044], 12, 4)])), punho); objeto('gema', p(poe(gema(.062, .8, 8, .5), (0, -.055, .0), (90, 0, 0))), gem, False)


def pvp():
    """as duas facções de frente: a lâmina clara e a lâmina negra cruzadas"""
    espada(-41, .07, m_lamina('#1c0508', '#6a0e14', '#ff5a38'), m_ferro('#100a0c', '#38262c', '#c07070', rug=(.2, .4)), m_couro('#200608', '#6a1216', '#d05048'), m_luz('#ff3418', 3.0)); espada(41, -.07, m_lamina('#8a94a8', '#d4dcea', '#ffffff', sujo='#2a3040'), m_ouro('#8a4e0c', '#f0a424', '#ffe48a', zinabre=0, rug=(.20, .36)), m_couro('#0c1a3c', '#24499a', '#8ab0f0'), m_luz('#58b8ff', 2.6))
    brilha(1.05); SAI(lado=-6, cima=4)


def m_diamante(c0='#042a86', c1='#1a94ea', c2='#d4f6ff', forca=.42):
    """pedra clara: cada faceta de um tom, do azul fundo ao quase branco"""
    m = Material('diamante'); g = m.conta('FRACT', m.conta('ADD', m.no('VectorMath', {0: m.no('NewGeometry').outputs['True Normal'], 1: (2.3, 4.1, 3.7)}, operation='DOT_PRODUCT').outputs['Value'], 9.0)); x = m.mistura(m.faixa(g, .0, .55), cor(c0), cor(c1)); x = m.mistura(m.faixa(g, .62, .95), x, cor(c2)); x = m.mistura(m.conta('MULTIPLY', m.faixa(m.barulho(3.2, 5, .6, 1.6), .5, .7), .30), x, cor(c2)); return m.liga(m.no('BsdfPrincipled', {'Base Color': x, 'Roughness': .06, 'IOR': 1.9, 'Coat Weight': 1.0, 'Coat Roughness': .01, 'Emission Color': x, 'Emission Strength': forca}).outputs[0])
def loja():
    """o diamante da loja, lapidado, com garras de ouro"""
    n = 8; R = [(.56, .40, 0), (.80, .24, 1), (1.0, .02, 0), (.62, -.42, 1), (.0, -.98, 0)]; V, f = [], []
    for r, z, k in R[:-1]: a = np.linspace(0, 2 * np.pi, n, endpoint=False) + k * np.pi / n + .2; V.append(np.stack([np.cos(a) * r, np.sin(a) * r, 0 * a + z], 1))
    v = np.concatenate(V + [[(0, 0, .40)], [(0, 0, -.98)]]); T, B = 4 * n, 4 * n + 1
    for i, (r, z, k) in enumerate(R[:-2]):
        for j in range(n): p, q = i * n + j, i * n + (j + 1) % n; s = (i + 1) * n + (j if k == 0 else (j + 1) % n); s2 = (i + 1) * n + ((j + 1) % n if k == 0 else (j + 2) % n); f += [(p, s, q), (q, s, s2)]
    f += [(T, j, (j + 1) % n) for j in range(n)] + [(B, 3 * n + (j + 1) % n, 3 * n + j) for j in range(n)]; objeto('pedra', (v.astype(F), np.array(f), {'comp': np.zeros(len(v), F)}), m_diamante(), False)
    E = [(V[i][j], V[i][(j + 1) % n]) for i in (0, 2) for j in range(n)]; objeto('fio', fios(E, .012), m_luz('#e8fbff', 1.6)); brilha(.8, b2='#a0e0ff'); SAI(lado=-12, cima=16)


# ---------------------------------------------------------------- masmorra e MVP, refeitos (o Rone, 31/12: "Só do Mvp e da masmorra que não gostei", "Mvp pode ser escrito")
PEDRA = lambda e=1.6: m_rocha('#2a2c36', '#7e8294', '#e6e8f0', '#07070c', esc=e)
def tocha(x, y, z, k=1.0):
    objeto('tocha', solta([tubo_([(x, y, z - .42 * k), (x, y, z)], [.040 * k, .060 * k], 10, 4)]), m_madeira('#2a140a', '#6a3c1c', '#c08850', 2.0)); objeto('copa', solta([poe(aro((0, 0, 0), .078 * k, .030 * k), (x, y, z - .02)), poe(aro((0, 0, 0), .070 * k, .022 * k), (x, y, z - .12 * k))]), m_ferro('#1c1c22', '#54565e', '#d0d4e0')); objeto('fogo', chama(.52 * k, .16 * k, 3, (x, y, z)), m_chama('#ffc850', '#ff6a08', '#b01c02', 1.5, .35)); luz('POINT', (x, y - .10, z + .20), (0, 0, 0), 16 * k * k, '#ff8a30', .08)
def masmorras():
    """a entrada: degraus, arco de pedra com uma caveira no alto, breu lá dentro e uma tocha de cada lado"""
    V = Volume((-1.14, -1.30, -1.45), (1.14, .40, 1.14), .016); rs = np.random.RandomState(4); G = lambda g: np.array(mathutils.Matrix.Rotation(math.radians(g), 3, 'Y'), F)
    for l in (-1, 1):
        for k in range(5): V.caixa((l * (.78 + rs.uniform(-.015, .02)), rs.uniform(-.02, .02), -.86 + k * .245), (.255 - .02 * (k % 2), .24, .117), .035, .006)
    for k in range(9): g = -90 + 180 * (k + .5) / 9; a = math.radians(g); V.caixa((math.sin(a) * .77, rs.uniform(-.02, .02) - (.05 if k == 4 else 0), .24 + math.cos(a) * .77), (.128, .24, .27 if k == 4 else .235), .035, .006, G(g))
    for k in range(3): V.caixa((0, -.42 - k * .20, -1.02 - k * .15), (.74 + k * .16, .34 + k * .10, .072), .022, .004)
    V.D += .012 * V.ruido(.12, 5, 3); objeto('pedra', V.malha(), PEDRA()); objeto('breu', pano(np.array([[(x, .20, z) for x in (-.62, .62)] for z in (-.98, .72)])), m_breu()); caveira((0, -.34, .92), (12, 0, 0), .27, m_osso_velho('#8a7850', '#e8dab0', '#fffaf0', '#140a04', esc=3), .013)
    for l in (-1, 1): tocha(l * .80, -.42, .02, 1.12)
    brilha(.95); SAI(lado=0, cima=12, expo=.35)


def mvp():
    """MVP escrito, em ouro, com a coroa em cima"""
    ou = m_ouro('#b06a10', '#ffbe3c', '#fff4c0', zinabre=0, rug=(.16, .28)); m = letras('MVP', FONTE, 1.0, .13, .026, ou, (0, 0, 0), .92); m.matrix_world = mathutils.Matrix.Translation((0, 0, -.30)) @ mathutils.Matrix.Diagonal((1.02, 1, 1.46, 1)) @ m.matrix_world; P = [(-.50, .28), (-.64, .68), (-.28, .47), (0, .78), (.28, .47), (.64, .68), (.50, .28)]; objeto('coroa', extruda(lambda X, Z: sd_poly(X, Z, P), .10, .035, .7, 1.0, .010), ou); objeto('bola', solta([poe(bolota_(.070, 18, 12), p) for p in ((-.65, 0, .71), (0, 0, .82), (.65, 0, .71))]), ou); objeto('rubi', solta([poe(gema(.075 if x == 0 else .055, .8, 8, .5), (x, -.10, .37), (90, 0, 0)) for x in (-.26, 0, .26)]), m_pedra('#6a0410', '#ff2a3a', 1.0), False); brilha(1.5); SAI(lado=-6, cima=4)


# ---------------------------------------------------------------- NPCs: a roda e o que cada um faz
OURO = lambda: m_ouro('#8a4e0c', '#f0a424', '#ffe48a', zinabre=0, rug=(.20, .36))
def roda():
    """a mesma moldura, redonda, para a placa dos NPCs"""
    pf = [(0, 0), (.004, .055), (-.028, .092), (-.062, .086), (-.076, .058), (-.090, .060), (-.106, .040), (-.112, 0)]; A = np.linspace(0, 2 * np.pi, 256, endpoint=False); P = np.array([[(math.cos(a) * (1 + d), -h, math.sin(a) * (1 + d)) for a in A] for d, h in pf]); v, f, at = pano(P, fecha=True); objeto('aro', (v, f[:, ::-1], at), m_ouro('#7a4e18', '#e0a848', '#fff0c0', zinabre=.05, rug=(.18, .34)))
    brilha(1.25, b='#ffe6b8'); s = bpy.context.scene; cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = 2.02; fotografa(arg('saida'), int(arg('px', '512')), int(arg('px', '512')), (0, 0, 0), 2.02, int(arg('am', '32')), 0, 0, .45, 'AgX')


def npc_pocao():
    """loja: frasco de vidro com a poção acesa por dentro"""
    pf = [(.0, -.80), (.40, -.80), (.62, -.62), (.66, -.34), (.50, -.02), (.24, .16), (.19, .30), (.19, .46)]; objeto('vidro', torno(pf + [(.27, .50), (.27, .57), (.16, .58)], 90), m_vidro('#c8ffe0', .02, .9, .04)); li = torno([(.0, -.75), (.36, -.75), (.57, -.60), (.61, -.35), (.52, -.08), (.40, .02), (.0, .03)], 80); objeto('liquido', li, m_liquido('#013a10', '#10d83c', .55, 2.6)); objeto('rolha', torno([(.0, .44), (.17, .44), (.19, .60), (.20, .78), (.0, .80)], 40, n=3), m_madeira('#4a2a12', '#a06a38', '#f0c088', 2.0)); objeto('gola', solta([poe(aro((0, 0, 0), .235, .045), (0, 0, .30)), poe(aro((0, 0, 0), .225, .030), (0, 0, .40))]), OURO()); rs = np.random.RandomState(3); objeto('bolhas', solta([poe(bolota_(r, 14, 10), (x, -.40, z)) for x, z, r in ((-.16, -.26, .055), (.14, -.38, .040), (.03, -.20, .034), (.28, -.24, .045), (-.30, -.42, .038))]), m_luz('#d8ffe0', 1.6)); luz('POINT', (0, 0, -.45), (0, 0, 0), 5, '#50ff80', .2); brilha(.95); SAI(lado=-10, cima=10)


def npc_coracao():
    """cura: coração de rubi com a cruz de ouro"""
    V = Volume((-1.0, -.60, -1.05), (1.0, .60, .95), .014); X, Y, Z = eixos_(V); x, y, z = X / .74, Y / .74 * 1.2, Z / .74 + .06; k = x * x + 2.25 * y * y + z * z - 1; f = k ** 3 - x * x * z ** 3 - .1125 * y * y * z ** 3; g = np.stack(np.gradient(f, .014)); V.D = (f / (np.sqrt((g ** 2).sum(0)) + .35)).astype(F); objeto('pedra', V.malha(), m_liquido('#4a0008', '#d80c20', .16, 2.4, .10, '#ff6a60')); V = Volume((-.50, -.70, -.45), (.50, -.10, .55), .011); V.caixa((0, -.40, .06), (.115, .12, .32), .035, .01); V.caixa((0, -.40, .06), (.32, .12, .115), .035, .01); V.D += .004 * V.ruido(.08, 3, 2); objeto('cruz', V.malha(), OURO()); brilha(1.0); SAI(lado=-12, cima=8)


def npc_bigorna():
    """forja: bigorna com o ferro em brasa e o martelo"""
    V = Volume((-1.15, -.50, -.80), (1.10, .50, .42), .014); V.caixa((.06, 0, .16), (.62, .27, .15), .04, .01); V.cone((-.50, 0, .19), (-1.02, 0, .26), .16, .03, .06); V.caixa((.08, 0, -.18), (.26, .19, .30), .05, .12); V.caixa((.06, 0, -.58), (.54, .32, .13), .05, .10); V.D += .006 * V.ruido(.10, 3, 3); objeto('bigorna', V.malha(), m_ferro('#33302e', '#8a8680', '#fff4e4', rug=(.24, .46)))
    objeto('brasa', poe(solta([lamina_reta(.86, lambda t: .10, .10, 60, 16, 0, 0)]), (-.42, -.10, .355), (90, 90, 0)), m_luz('#ff7a18', 2.2)); V = Volume((-.42, -.28, -.28), (.42, .28, .28), .012); V.caixa((0, 0, 0), (.34, .20, .20), .04, .01); V.caixa((.0, 0, 0), (.16, .222, .222), .03, .01); objeto('martelo', poe(V.malha(), (.05, -.10, .64), (0, 34, 0)), m_ferro('#4a4a4e', '#a8acb4', '#ffffff', rug=(.18, .36))); objeto('cabo', poe(tubo_([(0, 0, .10), (0, 0, .45), (0, 0, .92)], [.075, .068, .085], 12, 10), (.05, -.10, .64), (0, 34, 0)), m_madeira('#3a1e0c', '#8a5228', '#e8b070', 2.0)); luz('POINT', (-.1, -.35, .60), (0, 0, 0), 9, '#ff7a20', .15); brilha(1.35); SAI(lado=-16, cima=12)


def npc_balanca():
    """leilão: balança de ouro, um prato mais pesado que o outro"""
    ou = OURO(); g = math.radians(9); P = lambda s: (s * .74 * math.cos(g), -.02, .62 - s * .74 * math.sin(g)); L = [torno([(.0, -.92), (.42, -.92), (.44, -.84), (.24, -.76), (.10, -.66), (.090, -.40), (.12, -.10), (.080, .10), (.080, .56), (.11, .62), (.08, .72), (.0, .86)], 60, n=6), tubo_([P(-1), (-.36, -.02, .74), (0, -.02, .66), (.36, -.02, .62), P(1)], [.062, .080, .100, .080, .062], 12, 12), poe(aro((0, 0, 0), .13, .040, 'y'), (0, -.09, .64))]; pr = []
    for s in (-1, 1):
        a = np.array(P(s)); b = a + (0, 0, -.62); L += [poe(bolota_(.062, 14, 10), tuple(a)), poe(torno([(.0, -.15), (.18, -.12), (.31, -.02), (.33, .03), (.29, .02), (.0, -.06)], 50, n=5), tuple(b))]; L += [tubo_([tuple(a), tuple(b + (math.cos(t) * .30, math.sin(t) * .30, .02))], [.026, .026], 6, 3) for t in (-2.6, -.55, 1.57)]
        for k, (x, y, z) in enumerate(((0, -.05, .02), (.10, -.14, .03), (-.12, -.08, .05), (.02, -.08, .10)) if s > 0 else ((0, -.06, .02),)): pr.append(poe(torno([(.0, -.028), (.115, -.028), (.12, 0), (.115, .028), (.0, .028)], 30, n=2), tuple(b + (x, y, z)), (18 * (k - 1), 14 * k, 0)))
    objeto('balanca', solta(L), ou); objeto('moedas', solta(pr), m_ouro('#9a5404', '#ffb820', '#ffe890', zinabre=0, rug=(.25, .4))); brilha(1.25); SAI(lado=-8, cima=12)


AJUDA = ('SAI', 'OURO', 'PEDRA', 'brilha', 'heroi', 'gira_osso', 'fivela', 'espada', 'tocha')      # não são ícones
PECAS = {k: v for k, v in list(globals().items()) if callable(v) and getattr(v, '__module__', '') == __name__ and k not in AJUDA and not k.startswith('m_')}
if __name__ == '__main__':
    if arg('peca'): limpa(); PECAS[arg('peca')]()
    else: print(' '.join(PECAS))
