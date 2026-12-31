# Segunda parte dos ícones do menu e dos NPCs (31/12): carregada por pecas.py. Uma função por ícone; as de NPC começam com npc_.
from pecas import *
OURO_C = lambda: m_ouro('#9a5608', '#ffaa20', '#ffe08a', zinabre=0, rug=(.27, .44))
MADEIRA = lambda e=1.6, x=2: m_madeira('#34190a', '#7c4a22', '#d8a064', e, x)
VERMELHO = lambda: m_tecido('#3a060a', '#a81c20', '#f08860', trama=36)
PAPEL = lambda: m_papel(None, '#b08a50', '#f4e2b4', '#5a3410')
disco_ = lambda r, h, m=60: torno([(.0, -h), (r * .96, -h), (r, -h * .6), (r, h * .6), (r * .96, h), (.0, h)], m, n=3)
def pinga(r=.24, y=-.14, x=0, z=0): a = np.linspace(0, 2 * np.pi, 40, endpoint=False); q = r * (1 + .06 * np.sin(a * 5 + 1) + .04 * np.sin(a * 9)); P = np.array([[(x + math.cos(t) * w * k, y - h, z + math.sin(t) * w * k) for t, w in zip(a, q)] for k, h in ((.001, .062), (.62, .062), (.70, .085), (.88, .080), (1.0, .040), (1.0, 0))]); return pano(P, fecha=True)


def auto():
    """caça automática: engrenagem de aço com a seta de andar"""
    f = lambda X, Z: (lambda r, a: np.maximum((r - (.72 + .20 * np.clip(np.cos(a * 8) * 2.2 + .3, 0, 1))) * .86, .40 - r))(np.hypot(X, Z), np.arctan2(Z, X)); objeto('roda', extruda(f, .16, .045, 1.0, 1.0, .013), m_ferro('#4a4c54', '#a2a8b4', '#ffffff', rug=(.20, .40))); objeto('aro', solta([poe(aro((0, 0, 0), .42, .055), (0, -.15, 0), (90, 0, 0)), poe(aro((0, 0, 0), .66, .022), (0, -.165, 0), (90, 0, 0))]), OURO_C()); T = [(-.20, -.27), (.31, 0), (-.20, .27)]; objeto('seta', extruda(lambda X, Z: sd_poly(X, Z, T), .13, .05, .5, .5, .010, 0, -.06), m_liquido('#0a8a2a', '#4cff70', .75)); brilha(1.15); SAI(lado=-14, cima=10)


def banca():
    """banca de feira: toldo listrado, balcão e mercadoria"""
    objeto('madeira', solta([tubo_([(x, y, -.92), (x, y, z)], [.052, .052], 8, 3) for x in (-.74, .74) for y, z in ((-.40, .46), (.36, .80))]), MADEIRA()); V = Volume((-.95, -.65, -.98), (.95, .50, -.10), .015); V.caixa((0, -.04, -.26), (.86, .42, .06), .02, .01); [V.caixa((-.62 + .31 * k, -.36, -.60), (.140, .035, .32), .012, .004) for k in range(5)]; objeto('balcao', V.malha(), MADEIRA(1.6)); n = 6
    for k in range(n):
        x0, x1 = -.92 + 1.84 * k / n, -.92 + 1.84 * (k + 1) / n; q = np.linspace(0, 1, 12); L = [(.44, .86), (.10, .80), (-.24, .62), (-.52, .40), (-.55, .32), (-.55, .24)]; P = np.array([[(x0 + (x1 - x0) * u, y, z - (.09 * math.sin(math.pi * u) if i == 5 else 0)) for u in q] for i, (y, z) in enumerate(L)]); c = np.stack([curva(P[:, j], 5) for j in range(12)], 1); objeto('toldo', placa(c, .035), m_tecido('#300204', '#96100e', '#d84838', trama=30) if k % 2 == 0 else m_tecido('#8a7a5c', '#f0e4c4', '#fffaf0', trama=30))
    rs = np.random.RandomState(2)
    for x, c0, c1 in ((-.52, '#5a0406', '#e02418'), (.0, '#7a4a04', '#ffb020'), (.52, '#0c4a10', '#5ac838')): objeto('fruta', solta([poe(bolota_(.105, 18, 12), (x + dx, -.22 + dy, -.11 + dz)) for dx, dy, dz in ((-.12, 0, 0), (.12, 0, 0), (0, .10, 0), (0, -.10, .02), (0, .02, .13))]), m_liquido(c0, c1, .10, 3.0, .25))
    brilha(1.45); SAI(lado=-16, cima=8)


def best():
    """bestiário: livro de couro com o olho do monstro na capa"""
    ca, fo = livro(.98, 1.30, .34, .011); objeto('capa', ca, m_couro('#2a0c10', '#7a2024', '#d88058', (.36, .60))); objeto('folhas', fo, m_papel(None, '#a4824a', '#ecd8a8')) if False else objeto('folhas', com_uv(fo), PAPEL()); ou = OURO_C(); objeto('cantos', solta(cantoneiras(.98, 1.30, .34, .26)), ou); objeto('aro', solta([poe(aro((0, 0, 0), .285, .050), (.02, -.185, .02), (90, 0, 0))] + [ponta((.02 + math.cos(a) * .30, -.18, .02 + math.sin(a) * .30), (.02 + math.cos(a) * .50, -.17, .02 + math.sin(a) * .50), .065, .045) for a in np.radians((45, 135, 225, 315))]), ou); objeto('olho', olho(.27, (-.10, -1, .05), (.02, -.09, .02)), m_olho('#5a2a02', '#ffc020', '#e8d8b0', '#7a1008', .25, .06, .32, 1.1, .5)); brilha(1.25); SAI(lado=-24, cima=8)


def chat():
    """balão de fala de marfim com borda de ouro"""
    f = lambda X, Z: np.minimum(sd_caixa(X, Z, 0, .14, .92, .60, .30), sd_poly(X, Z, [(-.56, -.34), (-.60, -.92), (.02, -.38)])); objeto('borda', extruda(f, .13, .05, 1.0, 1.0, .014), OURO_C()); objeto('balao', com_uv(extruda(lambda X, Z: f(X, Z) + .10, .17, .05, 1.0, 1.0, .013)), m_porcelana('#e0d4b8', '#fff8e4', '#ffffff', .0, fio=0) if False else m_marmore('#d8c8a0', '#fff4d8', '#c8b080', esc=.8, veios=.25)); objeto('pontos', solta([poe(bolota_(.125, 24, 16), (x, -.17, .14)) for x in (-.44, 0, .44)]), m_liquido('#0a2a6a', '#2a78e8', .25)); brilha(1.15); SAI(lado=-12, cima=8)


def evo():
    """estrela de ouro lapidada"""
    objeto('estrela', estrela(5, 1.0, .46, .40), m_liquido('#b05c02', '#ffbe1c', .22, 2.0, .22, '#ffe890'), False); objeto('gema', poe(gema(.21, .8, 8, .5), (0, -.30, 0), (90, 0, 0)), m_diamante('#0a3aa0', '#3aa8ff', '#e0f8ff', .6), False); objeto('aro', poe(aro((0, 0, 0), .215, .045), (0, -.25, 0), (90, 0, 0)), OURO_C()); brilha(1.05); SAI(lado=-14, cima=8)


def guild():
    """estandarte da guilda, com o símbolo dos dois espinhos"""
    U, T = np.meshgrid(np.linspace(-1, 1, 120), np.linspace(0, 1, 120)); bar = 1.36 + .34 * (1 - np.abs(U[0])); Z = .74 - T * bar[None]; X = U * .62; Y = .045 * np.sin(U * 5 + T * 3) * (.3 + T); objeto('pano', pano(np.stack([X, Y, Z], 2)), m_tecido('#22063a', '#6a22a8', '#c890f0', trama=34)); em = lambda u, t: (float(u * .62), float(.045 * math.sin(u * 5 + t * 3) * (.3 + t)) - .03, float(.74 - t * (1.36 + .34 * (1 - abs(u))))); ou = OURO_C()
    objeto('borda', solta([tubo_malha_([em(u, t) for t in np.linspace(0, .99, 30)], [.045, .045], 8) for u in (-.98, .98)] + [tubo_malha_([em(u, .985) for u in np.linspace(-.98, .98, 41)], [.045, .045], 8), tubo_([(-.86, 0, .78), (.86, 0, .78)], [.062, .062], 12, 4)] + [poe(bolota_(.105, 20, 14), (l * .90, 0, .78)) for l in (-1, 1)] + simbolo_espinhos(1.02, .07, (0, -.11, .06))), ou); brilha(1.4); SAI(lado=-14, cima=5)


def help():
    """ajuda: a interrogação de ouro"""
    ou = OURO_C(); objeto('sinal', solta([tubo_([(-.44, 0, .42), (-.36, 0, .74), (0, 0, .92), (.38, 0, .74), (.42, 0, .40), (.16, 0, .12), (.02, 0, -.10), (.02, 0, -.32)], [.15, .17, .18, .18, .18, .17, .165, .15], 20, 12), poe(bolota_(.165, 26, 18), (-.44, 0, .42)), poe(bolota_(.15, 26, 18), (.02, 0, -.32)), poe(bolota_(.20, 30, 20), (.02, 0, -.74))]), ou); brilha(1.45); SAI(lado=-18, cima=8)


def mais():
    """as três barras de ouro do menu"""
    f = lambda z: (lambda X, Z: sd_poly(X, Z, [(-.92, z - .10), (-.80, z - .19), (.80, z - .19), (.92, z - .10), (.92, z + .10), (.80, z + .19), (-.80, z + .19), (-.92, z + .10)])); objeto('barras', solta([extruda(f(z), .17, .06, .98, .95, .014) for z in (-.62, 0, .62)]), OURO_C()); objeto('gemas', solta([poe(gema(.10, .7, 6, .5), (0, -.17, z), (90, 0, 0)) for z in (-.62, 0, .62)]), m_pedra('#6a0410', '#ff2a3a', .9), False); brilha(1.4); SAI(lado=-10, cima=10)


def manual():
    """o manual aberto, com a fita vermelha"""
    h = lambda u: .30 * (1 - np.exp(-u * 8)) * (1 - .52 * u); u = np.linspace(0, 1, 40); L = []; tx = []
    for s in (-1, 1):
        P = np.array([[(s * (.02 + .90 * q), y, float(h(q)) + .02) for q in u] for y in np.linspace(-.62, .62, 20)]); L.append(com_uv(placa(P if s > 0 else P[:, ::-1], .10, avesso=1.6)))
        for k in range(6): y = .42 - k * .165; a, b = .20, .84 - .12 * (k % 3 == 2); tx.append(placa(np.array([[(s * (.02 + .90 * q), y + d, float(h(q)) + .115) for q in np.linspace(a, b, 14)] for d in (-.022, .022)]), .008))
    objeto('folhas', solta(L), PAPEL()); objeto('letras', solta(tx), m_liso('#3a2010', .8, 0, 0)); V = Volume((-1.10, -.78, -.30), (1.10, .78, .06), .016); [V.caixa((s * .50, 0, -.14), (.50, .70, .045), .03, .02) for s in (-1, 1)]; objeto('capa', V.malha(), m_couro('#0a1a3a', '#1c4a92', '#7ab0f0', (.36, .6))); objeto('fita', placa(np.array([[(x + .05 * math.sin(y * 3), y, .16 - .30 * (y < -.66) * 1.0 - .02) for x in (-.05, 0, .05)] for y in np.linspace(.60, -.86, 30)]), .02), m_tecido('#4a0408', '#d0201c', '#ff8a70', trama=40)); [setattr(o, 'rotation_euler', (math.radians(18), 0, 0)) for o in bpy.data.objects if o.type == 'MESH']; brilha(1.25); SAI(lado=-14, cima=38)


def pergaminho_(selo=True, linhas=6):
    s = np.linspace(-1, 1, 200); U = np.linspace(-1, 1, 50); Z, Y = np.zeros_like(s), np.zeros_like(s); meio = .62
    for i, q in enumerate(s):
        if abs(q) <= meio: Z[i], Y[i] = q / meio * .68, -.02
        else: k = (abs(q) - meio) / (1 - meio); a = k * 4.2 * math.pi; r = .165 - .080 * k; sg = np.sign(q); Z[i] = sg * (.68 + math.sin(a) * r); Y[i] = -.02 - .165 + math.cos(a) * r
    X = np.where(np.abs(s) < meio, .60 - .02 * np.abs(np.sin(s * 23)), .68); P = np.stack([U[None] * X[:, None], np.repeat(Y[:, None], 50, 1), np.repeat(Z[:, None], 50, 1)], 2); objeto('folha', com_uv(pano(P)), PAPEL()); objeto('linhas', solta([placa(np.array([[(x, -.045, z + d) for x in np.linspace(-.42, .42 - .22 * (k % 3 == 2), 12)] for d in (-.022, .022)]), .010) for k, z in enumerate(np.linspace(.42, -.10 if selo else -.42, linhas - 2 if selo else linhas))]), m_liso('#4a2a12', .8, 0, 0))
    if selo: objeto('selo', solta([pinga(.25, -.05, .12, -.30)]), m_cera('#6a0408', '#d01818', '#2a0204')); objeto('fita', solta([ponta_de_faixa((.12, -.05, -.34), (x, 0, -1), .40, .10, k, .15) for k, x in ((3, -.28), (6, .22))]) if False else solta([placa(np.array([[(.12 + dx * t + w, -.045 - .02 * t, -.40 - .42 * t) for w in (-.07, 0, .07)] for t in np.linspace(0, 1, 8)]), .018) for dx in (-.20, .16)]), m_tecido('#4a0408', '#b8181c', '#ff8a70', trama=40)); objeto('marca', solta(simbolo_espinhos(.20, .05, (.12, -.125, -.30))), m_cera('#8a0a0c', '#ff4a3a', '#4a0406'))
def missoes2(): pergaminho_(); brilha(1.25); SAI(lado=-14, cima=8)
def npc_pergaminho(): missoes2()


def moveis():
    """poltrona de veludo vermelho com pés e frisos de ouro"""
    V = Volume((-.90, -.75, -.80), (.90, .62, 1.05), .017); V.caixa((0, .32, .28), (.50, .15, .60), .14, .02); V.bola((0, .32, .80), (.40, .15, .20), .10); V.caixa((0, -.10, -.28), (.46, .46, .20), .10, .02); [V.caixa((l * .62, -.06, -.18), (.15, .48, .30), .13, .02) for l in (-1, 1)]; X, Y, Z = eixos_(V); [V.bola((x, .16, z), .045, .06, True) for x, z in ((-.24, .62), (.24, .62), (0, .42), (-.24, .22), (.24, .22), (0, .82))]; objeto('veludo', V.malha(), m_tecido('#38040a', '#a8141c', '#ff7a68', trama=44)); ou = OURO_C()
    objeto('ouro', solta([poe(bolota_(.042, 14, 10), (x, .150, z)) for x, z in ((-.24, .62), (.24, .62), (0, .42), (-.24, .22), (.24, .22), (0, .82))] + [tubo_([(l * .62, -.55, .06), (l * .62, -.57, -.20), (l * .62, -.55, -.46)], [.055, .050, .055], 10, 6) for l in (-1, 1)] + [poe(bolota_(.10, 18, 12), (l * .62, -.52, .06)) for l in (-1, 1)] + [torno([(.0, -.30), (.055, -.30), (.085, -.18), (.05, -.10), (.09, 0), (.0, .02)], 24, (l * .60, y, -.52), 5) for l in (-1, 1) for y in (-.44, .30)] + [tubo_([(-.52, .24, .72), (-.40, .22, .98), (0, .22, 1.08), (.40, .22, .98), (.52, .24, .72)], [.045, .055, .060, .055, .045], 10, 10)]), ou); brilha(1.55); SAI(lado=-24, cima=10)
def npc_poltrona(): moveis()


def music():
    """alaúde"""
    f = lambda X, Z: np.minimum(np.hypot(X, Z + .42) - .52, sd_poly(X, Z, [(-.44, -.14), (.44, -.14), (.13, .42), (-.13, .42)]) - .03); V = Volume((-.70, -.30, -1.05), (.70, .55, .60), .015); V.bola((0, .06, -.42), (.53, .36, .53), .02); V.cone((0, .05, -.20), (0, .02, .42), .36, .10, .16); y = V.eixos[1][None, :, None]; V.D = np.maximum(V.D, -.02 - y).astype(F); objeto('corpo', V.malha(), m_madeira('#3a1406', '#96481a', '#f0b070', 1.8)); objeto('tampo', extruda(f, .035, .02, .70, 1.05, .011, 0, -.03), m_madeira('#8a5420', '#e0a45a', '#fff0c0', 1.6)); objeto('boca', poe(disco_(.17, .012), (0, -.072, -.30), (90, 0, 0)), m_breu()); ou = OURO_C(); objeto('roseta', solta([poe(aro((0, 0, 0), .185, .030), (0, -.075, -.30), (90, 0, 0)), placa(np.array([[(x, -.09, z) for x in (-.20, .20)] for z in (-.78, -.70)]), .04)]), ou); V = Volume((-.22, -.22, .30), (.22, .40, 1.45), .012); V.caixa((0, -.02, .78), (.075, .055, .46), .02, .01); V.caixa((0, .06, 1.28), (.105, .10, .14), .03, .01); objeto('braco', V.malha(), m_madeira('#1c0a04', '#4c2410', '#b07040', 1.8)); objeto('cordas', solta([tubo_([(x * 1.4, -.115, -.74), (x, -.095, 1.20)], [.011, .011], 6, 3) for x in (-.05, -.017, .017, .05)] + [poe(bolota_(.045, 14, 10), (l * .17, .06, z)) for l in (-1, 1) for z in (1.20, 1.34)]), ou); [setattr(o, 'rotation_euler', (0, math.radians(38), 0)) for o in bpy.data.objects if o.type == 'MESH']; brilha(1.35); SAI(lado=-10, cima=5)


def recordes():
    """a taça dos campeões"""
    ou = OURO_C(); objeto('taca', solta([torno([(.0, -.92), (.42, -.92), (.42, -.78), (.30, -.74), (.13, -.62), (.09, -.44), (.15, -.32), (.10, -.24), (.34, -.08), (.52, .22), (.58, .62), (.62, .70), (.56, .70), (.46, .24), (.0, .10)], 90, n=5)] + [tubo_([(l * .54, 0, .54), (l * .88, 0, .56), (l * .90, 0, .20), (l * .62, 0, .02), (l * .38, 0, -.02)], [.050, .062, .062, .055, .040], 12, 10) for l in (-1, 1)] + [poe(aro((0, 0, 0), .60, .040), (0, 0, .68)), poe(aro((0, 0, 0), .15, .035), (0, 0, -.32))]), ou); objeto('estrela', poe(estrela(5, .27, .12, .10), (0, -.52, .30), (-14, 0, 0)), m_liquido('#8a0410', '#ff3040', .35), False); objeto('base', torno([(.0, -1.10), (.50, -1.10), (.50, -.92), (.0, -.92)], 60, n=2), m_rocha('#120c10', '#3a3038', '#8a7c88', esc=2)); brilha(1.3); SAI(lado=-10, cima=12)
def npc_trofeu(): recordes()


def shop():
    """bolsa de moedas"""
    V = Volume((-.92, -.82, -.86), (.92, .82, .70), .015); X, Y, Z = eixos_(V); a = np.arctan2(Y, X); r = np.sqrt(X * X + (Y * 1.10) ** 2); pf = np.interp(Z, [-.80, -.72, -.40, .0, .22, .34, .50], [.36, .64, .76, .62, .38, .36, .56]); dob = (.045 * np.sin(a * 9 + .8 * np.sin(a * 4)) + .020 * np.sin(a * 19)) * np.clip((Z + .10) * 3, 0, 1); V.D = np.maximum((r - pf - dob) * .8, np.maximum(Z - .52 - .06 * np.sin(a * 5), -.78 - Z)).astype(F); V.D += .014 * V.ruido(.20, 4, 3); objeto('bolsa', V.malha(), m_couro('#2a1208', '#8a4a1e', '#f0b070', (.38, .62))); objeto('cordao', solta([tubo_malha_([(math.cos(b) * .43, math.sin(b) * .39, .27 + o) for b in np.linspace(0, 6.4, 80)], [.040, .040], 8) for o in (0, .075)] + [poe(bolota_(.075, 16, 12), (.20, -.52, .10))]), OURO_C()); mo = m_ouro('#b86a08', '#ffc430', '#fff4b0', zinabre=0, rug=(.16, .30)); objeto('moedas', solta([poe(solta([disco_(.21, .035, 40), poe(aro((0, 0, 0), .17, .022), (0, 0, .034)), poe(aro((0, 0, 0), .17, .022), (0, 0, -.034))]), p, g) for p, g in (((.56, -.62, -.74), (0, 0, 0)), ((.60, -.60, -.665), (4, 3, 0)), ((.54, -.64, -.59), (-3, 4, 0)), ((-.52, -.70, -.62), (72, 0, 20)), ((.12, -.86, -.76), (6, 0, 0)))] + [poe(gema(.13, .7, 8, .5), (0, -.74, -.30), (78, 0, 0))]), mo); brilha(1.4); SAI(lado=-10, cima=12)


def sit():
    """banco de madeira para sentar"""
    V = Volume((-1.05, -.55, -.75), (1.05, .60, .85), .017); [V.caixa((0, y, -.12), (.92, .115, .055), .025, .004) for y in (-.32, -.07, .18)]; [V.caixa((0, .40, z), (.88, .045, .105), .03, .004) for z in (.14, .40)]; V.caixa((0, .40, .62), (.70, .050, .09), .05, .05); [V.caixa((l * .80, .40, .08), (.075, .070, .66), .03, .01) for l in (-1, 1)]; [V.caixa((l * .80, -.32, -.38), (.075, .075, .28), .03, .02) for l in (-1, 1)]; [V.caixa((l * .84, -.02, .18), (.065, .42, .050), .03, .02) for l in (-1, 1)]; [V.caixa((l * .84, -.36, .02), (.050, .050, .18), .02, .02) for l in (-1, 1)]; V.D += .008 * V.ruido(.14, 4, 3); objeto('banco', V.malha(), m_madeira('#3c1c0a', '#9a5c2a', '#f0bc7c', 1.8, 0)); objeto('pregos', solta([poe(bolota_(.038, 12, 8), (l * .80, y, -.06)) for l in (-1, 1) for y in (-.32, -.07, .18)] + [poe(bolota_(.040, 12, 8), (l * .80, .345, z)) for l in (-1, 1) for z in (.14, .40)] + [poe(bolota_(.075, 16, 12), (l * .80, .40, .78)) for l in (-1, 1)]), OURO_C()); brilha(1.55); SAI(lado=-26, cima=16)


def skill():
    """rolo de magia fechado, com fita azul e a runa acesa"""
    a = np.linspace(0, 2 * np.pi * 3.4, 220); r = .34 - .075 * a / (2 * np.pi); X = np.linspace(-.86, .86, 40); P = np.stack([np.broadcast_to(X[:, None], (40, 220)), np.broadcast_to(np.cos(a) * r, (40, 220)), np.broadcast_to(np.sin(a) * r, (40, 220))], 2) + .012 * np.sin(X[:, None, None] * 9); L = [('rolo', com_uv(pano(P)), PAPEL())]; ou = OURO_C(); L.append(('varas', solta([tubo_([(-1.06, 0, 0), (1.06, 0, 0)], [.060, .060], 12, 3)] + [poe(bolota_(.115, 20, 14), (l * 1.08, 0, 0)) for l in (-1, 1)]), ou)); L.append(('fita', solta([placa(np.array([[(x, math.cos(t) * .365, math.sin(t) * .365) for x in (-.16, -.05, .05, .16)] for t in np.linspace(0, 2 * np.pi, 50)]), .030)]), m_tecido('#020a24', '#0a3490', '#3a78e0', trama=40))); L.append(('selo', solta([poe(disco_(.23, .05), (0, -.40, 0), (90, 0, 0)), poe(aro((0, 0, 0), .21, .035), (0, -.45, 0), (90, 0, 0))]), ou)); L.append(('runa', solta(simbolo_espinhos(.30, .10, (0, -.475, 0), (0, 32, 0))), m_luz('#5ac8ff', 2.4)))
    for n, m, mt in L: objeto(n, poe(m, (0, 0, 0), (0, -36, 0)), mt)
    brilha(1.3); SAI(lado=-8, cima=10)


def stat():
    """atributos: três colunas de cristal subindo"""
    for x, h, c0, c1, c2 in ((-.60, .62, '#5a0006', '#e00c1c', '#ff8a80'), (0, 1.10, '#044a0e', '#12c030', '#90ff98'), (.60, 1.62, '#04206a', '#0c70f0', '#90d0ff')): m, E = prisma(6, .25, .25, -.72, -.72 + h, -.72 + h + .22, gira=.3); objeto('coluna', poe(m, (x, 0, 0)), m_diamante(c0, c1, c2, .30), False); objeto('fio', poe(fios(E, .013), (x, 0, 0)), m_luz(c2, 1.0))
    V = Volume((-1.05, -.45, -.98), (1.05, .45, -.60), .014); V.caixa((0, 0, -.80), (.95, .36, .09), .04, .01); objeto('base', V.malha(), OURO_C()); brilha(.75); SAI(lado=-16, cima=14)


def tarefas():
    """folhinha do dia, com o visto"""
    objeto('folha', com_uv(extruda(lambda X, Z: sd_caixa(X, Z, 0, -.10, .74, .80, .08), .10, .03, .9, 1.0, .013)), PAPEL()); objeto('topo', extruda(lambda X, Z: sd_caixa(X, Z, 0, .62, .80, .22, .08), .14, .04, .95, .95, .013), m_cera('#5a0408', '#c81c1c', '#2a0204')); objeto('aneis', solta([poe(aro((0, 0, 0), .15, .042, 'x'), (x, 0, .86)) for x in (-.44, 0, .44)] + [poe(bolota_(.05, 14, 10), (x, -.15, .60)) for x in (-.66, .66)]), OURO_C()); T = [(-.46, -.18), (-.30, -.02), (-.10, -.24), (.36, .28), (.52, .12), (-.10, -.58)]; objeto('visto', extruda(lambda X, Z: sd_poly(X, Z, T), .08, .035, .7, .8, .011, 0, -.13), m_liquido('#0a7a22', '#3cf060', .35)); brilha(1.2); SAI(lado=-16, cima=8)


def tela():
    """lupa: o tamanho da tela"""
    G = (0, 45, 0); L = [('aro', solta([poe(aro((0, 0, 0), .56, .095), (0, 0, .36), (90, 0, 0)), torno([(.0, -.34), (.10, -.34), (.115, -.28), (.085, -.24), (.085, -.16), (.0, -.16)], 30, (0, 0, 0), 4), torno([(.0, -1.18), (.10, -1.18), (.14, -1.10), (.12, -1.02), (.0, -1.0)], 30, (0, 0, 0), 5)]), OURO_C()), ('cabo', torno([(.0, -1.04), (.10, -1.04), (.125, -.80), (.10, -.55), (.095, -.33), (.0, -.33)], 40, (0, 0, 0), 6), MADEIRA(2.2)), ('vidro', poe(poe(bolota_(.54, 50, 30), (0, 0, 0)), (0, 0, .36)), None)]
    for n, m, mt in L:
        if n == 'vidro': v = np.array(m[0]); v[:, 1] *= .13; m = (v, m[1], m[2]); mt = m_liquido('#1c6ac0', '#9adcff', .35, 1.2, .03, '#ffffff')
        objeto(n, poe(m, (0, 0, 0), (0, -42, 0)), mt)
    brilha(1.35); SAI(lado=-10, cima=6)


def trocar():
    """troca: uma seta de ouro para lá, uma de prata para cá"""
    A, B = seta(-.92, .92, .40, .15, .40, .50), seta(.92, -.92, -.40, .15, .40, .50); objeto('ouro', extruda(lambda X, Z: sd_poly(X, Z, A), .13, .05, 1.0, .9, .013), OURO_C()); objeto('prata', extruda(lambda X, Z: sd_poly(X, Z, B), .13, .05, 1.0, .9, .013), m_prata('#7a8494', '#d8e0ee', '#ffffff', rug=(.16, .30))); brilha(1.4); SAI(lado=-14, cima=10)


def vr():
    """óculos de realidade virtual, de latão e couro"""
    V = Volume((-1.05, -.60, -.60), (1.05, .45, .60), .016); V.caixa((0, -.06, 0), (.86, .28, .40), .15, .02); V.bola((0, -.20, -.44), (.20, .40, .24), .08, True); V.caixa((0, -.30, 0), (.10, .20, .22), .05, .06); objeto('corpo', V.malha(), m_couro('#1c0e08', '#6a3a1e', '#d09a68', (.38, .62))); ou = OURO_C(); objeto('aros', solta([poe(aro((0, 0, 0), .30, .070), (l * .44, -.36, .02), (90, 0, 0)) for l in (-1, 1)] + [poe(bolota_(.045, 14, 10), (l * x, -.34, z)) for l in (-1, 1) for x, z in ((.10, .30), (.78, .30), (.78, -.28))]), ou); objeto('lentes', solta([(lambda m: (np.array(m[0]) * (1, .35, 1) + (l * .44, -.33, .02), m[1], m[2]))(bolota_(.28, 36, 22)) for l in (-1, 1)]), m_liquido('#046a8a', '#3cf0ff', 1.0, 2.0, .03, '#ffffff')); objeto('correia', solta([placa(np.array([[(math.cos(t) * .92, .10 + math.sin(t) * .72, z + .34 * math.sin(t) ** 2) for z in (-.13, 0, .13)] for t in np.linspace(-.05, np.pi + .05, 60)]), .045)]), m_couro('#0e0604', '#3c1e10', '#a07048')); brilha(1.4); SAI(lado=-18, cima=14)


def amigos():
    """dois corações juntos"""
    objeto('grande', coracao((-.22, .10, .10), (0, -12, 0), 1.0, .017), m_liquido('#7a0410', '#ff2040', .22, 2.2, .08, '#ff9a90')); objeto('pequeno', coracao((.46, -.40, -.36), (0, 14, 0), .60, .022), m_ouro('#b06808', '#ffb828', '#ffe89a', zinabre=0, rug=(.27, .44))); brilha(1.15); SAI(lado=-8, cima=6)


def agenda():
    """o relógio dos eventos"""
    ou = OURO_C(); y = lambda m, d: poe(m, (0, -d, 0), (90, 0, 0)); objeto('caixa', solta([y(disco_(.88, .10, 90), 0), y(aro((0, 0, 0), .86, .110, 'z', 96, 16), .08), y(aro((0, 0, 0), .73, .022), .115)]), ou); objeto('face', com_uv(y(disco_(.80, .04, 90), .085)), m_marmore('#d8c8a0', '#fff6dc', '#c8b080', esc=.8, veios=.2)); objeto('marcas', solta([placa(np.array([[(math.sin(a) * r + math.cos(a) * w, -.135, math.cos(a) * r - math.sin(a) * w) for w in ((-.045, .045) if k % 3 == 0 else (-.022, .022))] for r in (.50 if k % 3 == 0 else .57, .67)]), .015) for k, a in enumerate(np.linspace(0, 2 * np.pi, 12, endpoint=False))]), m_liso('#4a2410', .6, 0, .3)); mao = lambda g, h, w: ponta((-math.sin(math.radians(g)) * .10, -.17, -math.cos(math.radians(g)) * .10), (math.sin(math.radians(g)) * h, -.17, math.cos(math.radians(g)) * h), w, .03); objeto('maos', solta([mao(-52, .42, .075), mao(48, .62, .060)]), m_cera('#7a0408', '#d81c20', '#3a0204')); objeto('pino', poe(bolota_(.075, 18, 12), (0, -.20, 0)), ou); brilha(1.2); SAI(lado=-12, cima=8)


def heroi_():
    pass
def trocar_heroi():
    """trocar de personagem: Kravenox e Lyra, com as setas de ouro da troca"""
    heroi('evolucoes/03-espinhos-aflorados', (-.42, -.10, -.27), 10, .94, ('Icosphere', 'asas'), .58, 1.25); ly = heroi('herois/lyra/03-barreira-de-memorias', (.44, .0, -.25), -10, .94, ('Icosphere', 'cristal'), .6); gira_osso(ly, 'braco_d', (-70, 0, 0)); C = (0, -.95, 1.03); arco_ = lambda g0, g1: [(C[0] + math.cos(math.radians(g)) * .74, C[1], C[2] + math.sin(math.radians(g)) * .74) for g in np.linspace(g0, g1, 24)]; L = []
    for g0, g1 in ((150, 48), (-30, -132)): c = arco_(g0, g1); e = np.array(c[-1]) - np.array(c[-2]); e /= np.linalg.norm(e); L += [tubo_malha_(c, [.030, .055, .070, .070], 12), ponta(tuple(np.array(c[-1]) - e * .10), tuple(np.array(c[-1]) + e * .26), .17, .09, exp=2.0, afina=1.0)]
    objeto('setas', solta(L), OURO_C()); A = (0, 0, 1.05); luz('AREA', (-2.2, -4.4, 4.2), A, 290, '#fff0dc', 2.2); luz('AREA', (2.6, -4.6, 1.6), A, 140, '#cfdcff', 3.0); luz('AREA', (0, 2.6, 4.2), A, 420, '#ffe0b0', 2.0); luz('AREA', (3.8, 1.8, 2.2), A, 520, '#8fc0ff', 1.6); luz('AREA', (-3.8, 1.8, 2.0), A, 560, '#ffb060', 1.6)
    w = bpy.data.worlds.new('mundo'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = cor('#3a4668'); w.node_tree.nodes['Background'].inputs[1].default_value = .7; fotografa(arg('saida'), int(arg('px', '640')), int(arg('px', '640')), (0, 0, 1.0), 1.98, int(arg('am', '32')), 0, 5, .35, 'Khronos PBR Neutral')


def pvp_escrito():
    """PVP escrito em ouro, com as duas espadas cruzadas em cima e o fundo vermelho: o botão que liga o modo PVP (o Rone, 31/12: "É melhor escrever PVP nele")"""
    for g, y, lam in ((-48, .24, m_lamina('#5a6478', '#b8c4d8', '#ffffff', sujo='#2a3040')), (48, .12, m_lamina('#8a94a8', '#e4ecf8', '#ffffff', sujo='#2a3040'))): espada(g, y, lam, OURO_C(), m_couro('#200608', '#6a1216', '#d05048'), m_luz('#ff3418', 1.0))
    for o in list(bpy.data.objects):
        if o.type == 'MESH': o.matrix_world = mathutils.Matrix.Translation((0, 0, .40)) @ mathutils.Matrix.Scale(.78, 4) @ o.matrix_world
    ou = m_ouro('#c07818', '#ffca48', '#fffad8', zinabre=0, rug=(.16, .28)); m = letras('PVP', FONTE, 1.0, .13, .026, ou, (0, 0, 0), .92); m.matrix_world = mathutils.Matrix.Translation((0, -.22, -.42)) @ mathutils.Matrix.Diagonal((1.22, 1, 1.46, 1)) @ m.matrix_world; brilha(1.5); SAI(lado=0, cima=4)


# ---------------------------------------------------------------- NPCs
def npc_mapa():
    """viagem: a bússola"""
    ou = OURO_C(); y = lambda m, d: poe(m, (0, -d, 0), (90, 0, 0)); objeto('caixa', solta([y(disco_(.86, .12, 90), 0), y(aro((0, 0, 0), .84, .115), .10), poe(aro((0, 0, 0), .13, .045, 'y'), (0, 0, 1.06))]), ou); objeto('face', y(disco_(.76, .04, 80), .10), m_liso('#0c2a5a', .25, 0, 1.0)); a = np.pi / 2; objeto('rosa', poe(estrela(4, .66, .15, .05), (0, -.15, 0)), m_marmore('#d8c8a0', '#fff6dc', '#c8b080', veios=.1), False); G = lambda M: poe(M, (0, 0, 0), (0, 32, 0)); objeto('norte', G(ponta((0, -.24, 0), (0, -.24, .62), .125, .05, exp=1.0, afina=1.0)), m_cera('#8a0408', '#f02020', '#3a0204')); objeto('sul', G(ponta((0, -.24, 0), (0, -.24, -.62), .125, .05, exp=1.0, afina=1.0)), m_prata('#9aa4b4', '#eef4ff', '#ffffff')); objeto('pino', poe(bolota_(.085, 18, 12), (0, -.27, 0)), ou); brilha(1.25); SAI(lado=-10, cima=8)


def npc_castelo():
    """guerra de guildas: o castelo com as bandeiras"""
    V = Volume((-1.0, -.52, -.90), (1.0, .52, 1.02), .016); V.caixa((0, .06, -.34), (.62, .24, .50), .02, .004); X, Y, Z = eixos_(V)
    for l in (-1, 1): q = np.hypot(X - l * .66, Y); V.D = np.minimum(V.D, np.maximum(q - .27, np.maximum(Z - .28, -.86 - Z))); V.D = np.minimum(V.D, np.maximum(q - .32, np.maximum(Z - .40, .22 - Z))); an = np.arctan2(Y, X - l * .66); V.D = np.minimum(V.D, np.maximum(np.maximum(np.abs(q - .27) - .055, np.maximum(Z - .56, .36 - Z)), -np.cos(an * 6) * .12))
    q = np.hypot(X, Y - .10); V.D = np.minimum(V.D, np.maximum(q - .27, np.maximum(Z - .62, -.3 - Z))); V.D = np.minimum(V.D, np.maximum(q - .33, np.maximum(Z - .74, .56 - Z))); an = np.arctan2(Y - .10, X); V.D = np.minimum(V.D, np.maximum(np.maximum(np.abs(q - .275) - .058, np.maximum(Z - .90, .70 - Z)), -np.cos(an * 6 + 1.57) * .12)); V.D = V.D.astype(F); [V.caixa((x, -.12, .20), (.060, .08, .07), .01, .004) for x in (-.30, -.10, .10, .30)]
    V.caixa((0, -.20, -.62), (.19, .30, .26), .01, .004, None, True); V.D = np.maximum(V.D, -np.maximum(np.hypot(X, Z + .36) - .19, np.abs(Y + .20) - .30)).astype(F); [V.caixa((l * .66, -.27, .02), (.045, .10, .12), .01, .004, None, True) for l in (-1, 1)]; V.caixa((0, -.17, .36), (.050, .10, .12), .01, .004, None, True); V.D += .008 * V.ruido(.12, 5, 3); objeto('pedra', V.malha(), m_rocha('#4a4650', '#a8a4ac', '#f6f0ec', '#0c0a12', esc=1.8)); objeto('luzes', solta([placa(np.array([[(x + d, y, z + e) for d in (-w, w)] for e in (-h, h)]), .01) for x, y, z, w, h in ((-.66, -.16, .02, .06, .14), (.66, -.16, .02, .06, .14), (0, -.06, .36, .07, .14), (0, .0, -.50, .22, .40))]), m_luz('#ff8410', 1.1))
    T = lambda x, y, z: placa(np.array([[(x + .36 * u, y + .03 * math.sin(u * 6), z - v * .24 * (1 - .75 * u) - .10 * u * 0) for u in np.linspace(0, 1, 12)] for v in np.linspace(0, 1, 6)]), .02); objeto('bandeira', solta([T(-.66, 0, .96), T(.66, 0, .96), T(0, .10, 1.36)]), m_tecido('#5a060a', '#e02420', '#ff9a80', trama=30)); objeto('mastro', solta([tubo_([(x, y, z0), (x, y, z1)], [.026, .026], 8, 3) for x, y, z0, z1 in ((-.66, 0, .40, 1.0), (.66, 0, .40, 1.0), (0, .10, .70, 1.40))]), OURO_C()); brilha(1.35); SAI(lado=-16, cima=10)


def npc_espadas():
    """arena de duelos: o escudo na frente de duas espadas"""
    ac = lambda: m_lamina('#8a94a8', '#d4dcea', '#ffffff', sujo='#2a3040'); espada(-41, .16, ac(), OURO_C(), m_couro('#200608', '#7a161a', '#e06058'), m_luz('#ffb030', 2.2)); espada(41, .06, ac(), OURO_C(), m_couro('#200608', '#7a161a', '#e06058'), m_luz('#ffb030', 2.2)); y = lambda m, d: poe(m, (0, -d, .10), (90, 0, 0)); objeto('escudo', y(torno([(.0, .20), (.24, .17), (.44, .08), (.54, -.02), (.52, -.05), (.0, -.05)], 80, n=5), .12), m_cera('#5a0408', '#c01a1c', '#2a0204')); objeto('ferro', solta([y(aro((0, 0, 0), .53, .058), .11), y(torno([(.0, .18), (.09, .16), (.15, .06), (.15, .0), (.0, .0)], 40, n=5), .28)] + [poe(bolota_(.040, 12, 8), (math.cos(a) * .40, -.24, .10 + math.sin(a) * .40)) for a in np.linspace(0, 2 * np.pi, 8, endpoint=False)]), OURO_C()); brilha(1.25); SAI(lado=-8, cima=5)


def npc_templo():
    """o Templo do Eco Selado, aceso por dentro"""
    V = Volume((-1.10, -.70, -.98), (1.10, .55, .96), .016); [V.caixa((0, -.05, -.88 + k * .11), (1.02 - k * .09, .58 - k * .09, .055), .012, .003) for k in range(3)]; V.caixa((0, -.05, .38), (.86, .42, .075), .012, .003); V.caixa((0, .28, -.10), (.74, .05, .50), .01, .003); objeto('base', V.malha(), m_marmore('#a89c88', '#fff4de', '#8a7c68', esc=1.4, veios=.4)); T = [(-.94, .46), (.94, .46), (0, .94)]; objeto('frontao', solta([extruda(lambda X, Z: sd_poly(X, Z, T), .46, .03, 1.0, 1.0, .015, 0, -.05)]), m_marmore('#a89c88', '#fff4de', '#8a7c68', esc=1.4, veios=.4)); objeto('colunas', solta([torno([(.0, -.60), (.135, -.60), (.135, -.54), (.10, -.52), (.095, -.0), (.085, .22), (.13, .27), (.13, .32), (.0, .32)], 24, (x, -.32, 0), 2) for x in (-.66, -.24, .24, .66)]), m_marmore('#b8ac98', '#fffaec', '#8a7c68', esc=1.4, veios=.3)); objeto('eco', placa(np.array([[(x, .20, z) for x in np.linspace(-.72, .72, 6)] for z in (-.58, .32)]), .01), m_luz('#0a90c8', .9)); objeto('selo', solta([poe(aro((0, 0, 0), .13, .032), (0, -.53, .64), (90, 0, 0)), poe(bolota_(.07, 16, 12), (0, -.53, .64))]), OURO_C()); luz('POINT', (0, 0, -.1), (0, 0, 0), 10, '#40d8ff', .2); brilha(1.2); SAI(lado=-14, cima=9)


def npc_cartas():
    """cripta das cartas: leque de três cartas"""
    for k, (g, x, z, y) in enumerate(((-22, -.40, -.05, .10), (0, 0, .04, 0), (22, .40, -.05, -.10))):
        G = lambda m: poe(m, (x, y, z), (0, g, 0)); objeto('borda', G(extruda(lambda X, Z: sd_caixa(X, Z, 0, 0, .46, .72, .08), .030, .015, .6, .8, .012)), OURO_C()); objeto('carta', G(extruda(lambda X, Z: sd_caixa(X, Z, 0, 0, .39, .65, .05), .038, .012, .6, .8, .012)), m_liso(('#5a0c1c', '#3a1280', '#0c3a7a')[k], .25, 0, 1.0)); objeto('sinal', G(solta(simbolo_espinhos(.52, .05, (0, -.055, 0)) if k != 1 else simbolo_espinhos(.52, .05, (0, -.055, 0)))), OURO_C()); objeto('canto', G(solta([poe(gema(.06, .7, 6, .5), (l * .28, -.045, s * .53), (90, 0, 0)) for l in (-1, 1) for s in (-1, 1)])), m_pedra('#6a4a04', '#ffe070', 1.0), False)
    brilha(1.35); SAI(lado=-8, cima=6)


def npc_estrelas(): evo()


def npc_pesca():
    """o peixe fisgado"""
    V = Volume((-1.0, -.40, -.62), (1.0, .40, .62), .014); V.bola((-.12, 0, 0), (.62, .20, .36), .03); V.cone((.20, 0, 0), (.62, 0, .02), .20, .085, .12); V.bola((-.78, 0, -.05), (.10, .12, .035), .03, True); X, Y, Z = eixos_(V); k = np.clip((X + .38) * 5, 0, 1) * np.clip((.60 - X) * 4, 0, 1); V.D += (.011 * np.sin((X - Z) * 38) * np.sin((X + Z) * 38) * k).astype(F); D = [(lambda o: o)(None)]; L = [('peixe', V.malha(), m_ouro('#b83404', '#ff8a18', '#ffe49a', zinabre=0, rug=(.26, .42)))]; m = m_cera('#a81c06', '#ff6420', '#4a0a04')
    tail = [(.52, .02), (.98, .46), (.86, .04), (.98, -.42)]; dorso = [(-.42, .26), (-.14, .60), (.34, .46), (.34, .18)]; barr = [(-.16, -.30), (.02, -.58), (.26, -.46), (.24, -.16)]; pe = [(-.22, -.02), (.10, .06), (.16, -.20), (-.06, -.22)]
    L += [('nada', solta([extruda(lambda X, Z, P=P: sd_poly(X, Z, P), .028, .015, 1.05, .70, .012) for P in (tail, dorso, barr)] + [extruda(lambda X, Z: sd_poly(X, Z, pe), .025, .012, .5, .5, .012, 0, -.23)]), m), ('olho', olho(.082, (-.15, -1, .1), (-.50, -.135, .09)), m_olho('#1c1404', '#fff0c0', '#ffffff', '#c0a080', .30, .17, 1, .5))]
    for n, q, mt in L: objeto(n, poe(q, (.06, 0, -.10), (0, -24 + 48, 0)), mt)
    objeto('anzol', solta([tubo_([(-.66, -.02, 1.02), (-.66, -.02, .56), (-.66, -.03, .24), (-.80, -.05, .10), (-.94, -.05, .22), (-.92, -.04, .40)], [.026, .034, .042, .044, .038, .008], 10, 10), poe(aro((0, 0, 0), .065, .024, 'y'), (-.66, -.02, 1.07))]), m_prata('#9aa4b4', '#eef4ff', '#ffffff')); brilha(1.2); SAI(lado=-6, cima=4)


def npc_broto():
    """sítio: a muda no vaso de barro"""
    objeto('vaso', torno([(.0, -.92), (.34, -.92), (.40, -.88), (.54, -.40), (.62, -.38), (.62, -.22), (.52, -.22), (.50, -.30), (.0, -.30)], 70, n=3), m_marmore('#7a2e10', '#d0683a', '#4a1808', esc=1.2, veios=.35, quina='#ffc090')); a = np.linspace(0, 2 * np.pi, 60); objeto('terra', pano(np.array([[(math.cos(b) * k * .51, math.sin(b) * k * .51, -.27 + .10 * (1 - k * k) + .018 * math.sin(b * 9 + k * 14)) for b in a] for k in np.linspace(.001, 1, 14)])), m_rocha('#1c0e06', '#4a2a14', '#8a5a30', esc=4))
    objeto('caule', solta([tubo_([(0, 0, -.22), (.03, 0, .10), (0, 0, .34)], [.055, .050, .045], 10, 8)]), m_liquido('#1c6a10', '#6ad838', .10, 3, .3))
    def folha_(l, h, w, z0, sobe): t = np.linspace(0, 1, 26); q = np.linspace(-1, 1, 15); W = w * np.sin(np.pi * t ** .80) ** .85 + .004; x = l * h * t; z = z0 + sobe * np.sin(t * 1.9); return placa(np.array([[(x[i] - l * .10 * W[i] * abs(s), W[i] * s * .55, z[i] + W[i] * s * .85 - .06 * abs(s) * W[i]) for s in q] for i in range(26)]), .035)
    objeto('folhas', solta([folha_(-1, .82, .30, .30, .44), folha_(1, .82, .30, .30, .50), poe(folha_(1, .56, .19, 0, .22), (0, -.02, .32), (0, -62, 0))]), m_liquido('#0c6a14', '#58e030', .14, 2.6, .22, '#d0ff90')); brilha(1.25); SAI(lado=-10, cima=14)


def npc_caveira():
    """Limiar e Catacumbas: a caveira de olhos roxos"""
    caveira((0, 0, 0), (0, 0, 0), .95, m_osso_velho('#6a6058', '#d8ccb4', '#ffffff', '#120818', aceso=('#a040ff', 9.0)), .0135); [luz('POINT', (l * .28, -.75, .08), (0, 0, 0), 5, '#a040ff', .06) for l in (-1, 1)]; brilha(1.05, b='#b070ff', b2='#8a40ff'); SAI(lado=-16, cima=6)


def npc_mala():
    """itens raros: o baú fechado a ouro"""
    V = Volume((-1.0, -.72, -.78), (1.0, .72, .10), .016); V.caixa((0, 0, -.36), (.84, .52, .36), .05, .01); objeto('caixa', V.malha(), m_madeira('#2a1006', '#7a3e18', '#e0a060', 1.8, 0)); a = np.linspace(0, np.pi, 40); X = np.linspace(-.84, .84, 30); P = np.array([[(x, -math.cos(t) * .53, .04 + math.sin(t) * .50) for x in X] for t in a]); objeto('tampa', placa(P, .06), m_madeira('#2a1006', '#8a461c', '#e8a868', 1.8, 0)); objeto('lados', solta([poe((lambda n: (np.concatenate([[(0, 0, 0)], [(0, -math.cos(t) * .52, math.sin(t) * .49) for t in np.linspace(0, np.pi, n)]]).astype(F), np.array([(0, i, i + 1) for i in range(1, n)]), {'comp': np.zeros(n + 1, F)}))(30), (l * .82, 0, .04)) for l in (-1, 1)]), m_madeira('#2a1006', '#7a3e18', '#e0a060', 1.8)); ou = OURO_C(); L = []
    for x in (-.78, -.36, .36, .78): L.append(placa(np.array([[(x + d, y, z) for d in (-.075, 0, .075)] for y, z in [(-.555, -.70), (-.555, -.02)] + [(-math.cos(t) * .59, .04 + math.sin(t) * .56) for t in np.linspace(0, np.pi, 30)]]), .035))
    L += [placa(np.array([[(x, -.56, z) for x in np.linspace(-.86, .86, 10)] for z in (-.10, .02)]), .04), placa(np.array([[(x, -.56, z) for x in np.linspace(-.86, .86, 10)] for z in (-.74, -.64)]), .04)]; objeto('ouro', solta(L), ou); objeto('fecho', poe(extruda(lambda X, Z: sd_caixa(X, Z, 0, 0, .17, .21, .06), .06, .03, .3, .3, .010), (0, -.62, -.06)), ou); objeto('buraco', solta([poe(disco_(.050, .012, 24), (0, -.685, -.02), (90, 0, 0)), placa(np.array([[(x, -.69, z) for x in (-.020, .020)] for z in (-.15, -.03)]), .008)]), m_breu()); brilha(1.45); SAI(lado=-24, cima=16)


AJUDA2 = ('disco_', 'pinga', 'pergaminho_', 'heroi_')
PECAS.update({k: v for k, v in list(globals().items()) if callable(v) and getattr(v, '__module__', '') == __name__ and k not in AJUDA2 and k not in AJUDA and not k.startswith('m_') and k == k.lower()})
if __name__ == '__main__':
    if arg('peca'): limpa(); PECAS[arg('peca')]()
    else: print(' '.join(PECAS))
