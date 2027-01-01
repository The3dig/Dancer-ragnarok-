# As molduras das cartas, os estandartes, a rosácea da Catedral e a tábua do Templo (31/12), esculpidos aqui no estúdio. Foto de frente, no recorte exato que o jogo usa.
#   KIT=... python3 molduras.py --peca=carta_ouro --saida=/tmp/m/carta_ouro.png [--px=720 --am=24]
from itens import *
import mathutils
def frente_(W, Hh, px, cima=0, lado=0, expo=.35, forca=1.3, vista='AgX'): px = int(px); vitrine((0, 0, 0), max(W, Hh) * .5, forca, c_borda='#c2d8ff', c_borda2='#ffd9a0', mundo='#2c344c', f_mundo=.80); fotografa(arg('saida'), int(px), int(round(px * Hh / W)), (0, 0, 0), Hh, int(arg('am', '24')), lado, cima, expo, vista)
def janela(X, Z, x0, z0, x1, z1, r=.05): return sd_caixa(X, Z, (x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, r)
def px_(x, y, H): return (x - 120) / 100, (H / 2 - y) / 100
def viva(P, r0=.03, r1=.012, m=9): return tubo_malha_([tuple(p) for p in curva(np.array(P, float), 24)], list(np.linspace(r0, r1, len(curva(np.array(P, float), 24)))), m)
def moldura(H, vao, placa_, metal, filete, fundo, enfeite, borda=.05, quina=.10, arco=0):
    """vao e placa_ em pontos da figura final de 240 x H; o metal fica em volta dos dois"""
    a, b = px_(vao[0], vao[1], H), px_(vao[2], vao[3], H); c, d = px_(placa_[0], placa_[1], H), px_(placa_[2], placa_[3], H); h = H / 200
    def vaz(X, Z):
        j = janela(X, Z, a[0], b[1], b[0], a[1], .06)
        if arco: j = np.maximum(j, -(np.minimum(np.hypot(X, Z - (a[1] - .86)) - .86, Z - (a[1] - .86))))  if False else j
        return np.minimum(j, janela(X, Z, c[0], d[1], d[0], c[1], .05))
    f = lambda X, Z: np.maximum(sd_caixa(X, Z, 0, 0, 1.13, h - .07, quina), -vaz(X, Z)); objeto('metal', extruda(f, .11, borda, 1.3, h + .1, .010), metal)
    objeto('fundo', extruda(lambda X, Z: sd_caixa(X, Z, 0, 0, 1.06, h - .14, .05), .03, .01, 1.3, h + .1, .02, y=.10), fundo)
    L = []
    for (x0, z1), (x1, z0), k in ((a, b, .022), (c, d, .018)): L.append(extruda(lambda X, Z: np.abs(janela(X, Z, x0 - .02, z0 - .02, x1 + .02, z1 + .02, .07)) - k, .05, .02, 1.3, h + .1, .010, y=-.10))
    L.append(extruda(lambda X, Z: np.abs(sd_caixa(X, Z, 0, 0, 1.09, h - .11, quina * .9)) - .020, .05, .02, 1.3, h + .1, .010, y=-.10)); objeto('filete', solta(L), filete); enfeite(a, b, c, d, h)
def cantos(h, x=1.02, dz=.17): return [(sx, sz, sx * x, sz * (h - dz)) for sx in (-1, 1) for sz in (-1, 1)]
def voluta(x, z, r, s=1, y=-.16): t = np.linspace(0, 1, 46); return tubo_malha_([(x + s * r * (1 - .8 * u) * math.cos(u * 8.5 + .3), y - .03 * u, z + r * (1 - .8 * u) * math.sin(u * 8.5 + .3)) for u in t], list(np.interp(t, [0, .5, 1], [.014, .028, .034])), 8)
def carta_prata():
    fe = m_ferro('#3a3e46', '#8a929e', '#f4f8ff', rug=(.20, .42), ferrugem=.18); fi = m_ferro('#4a4e56', '#a2a8b2', '#d8dce4', rug=(.18, .34))
    def enf(a, b, c, d, h):
        L, R_ = [], []
        for sx, sz, x, z in cantos(h): L.append(poe(extruda(lambda X, Z: sd_poly(X, Z, [(-.17, -.20), (-.17, .15), (.18, .15), (.18, .02), (-.02, -.02), (-.05, -.20)]) - .01, .05, .03, .4, .4, .010), (x, -.13, z), (0, 0, 0))) if False else L.append(extruda(lambda X, Z: np.maximum(np.maximum(np.abs(X - x * .97) + np.abs(Z - z * .985) - .30, np.abs(X) - 1.135), np.abs(Z) - h + .065), .05, .03, 1.3, h + .1, .010, y=-.12)); R_.append(poe(bola_(.055, (0, 0, 0), (1, .7, 1)), (x * .985, -.20, z * .99)))
        for z in np.linspace(-h + .62, h - .55, 5):
            for s in (-1, 1): R_.append(poe(bola_(.036, (0, 0, 0), (1, .6, 1)), (s * 1.0, -.13, z)))
        for s in (-1, 1):
            for z in (-.9, -.1, .7): L += [viva([(s * 1.0, -.12, z - .28), (s * 1.045, -.14, z - .10), (s * .955, -.14, z + .08), (s * 1.0, -.12, z + .26)], .030, .012), ponta((s * 1.02, -.13, z - .02), (s * 1.10, -.20, z + .12), .05, .04), ponta((s * .98, -.13, z + .10), (s * .90, -.20, z + .22), .05, .04)]
        objeto('canto', solta(L), fi); objeto('rebite', solta(R_), fi)
    moldura(351, (28, 29, 212, 267), (30, 284, 210, 326), fe, fi, m_ferro('#0c0c0e', '#1e1e22', '#3a3a40'), enf); frente_(2.40, 3.51, arg('px', '720'))
def carta_bronze():
    br = m_ouro('#3a1c0c', '#9a5a28', '#f0b880', zinabre=.55, c_zin='#2f7a64', rug=(.28, .5)); fi = m_ouro('#4a220c', '#b06a30', '#d08c50', zinabre=.15)
    def enf(a, b, c, d, h):
        V, FO = [], []; q = np.random.RandomState(3)
        for s in (-1, 1):
            z = np.linspace(-h + .30, h - .30, 40); V.append(tubo_malha_([(s * (.945 + .055 * math.sin(k * .9)), -.14, t) for k, t in enumerate(z)], [.022] * 40, 8))
            for k, t in enumerate(z[2:-2:3]): L_ = s * (1 if k % 2 else -1); FO.append(poe(infla(lambda X, Z: np.maximum(np.hypot(X - .30, Z) - .36, np.hypot(X + .30, Z) - .36), .06, .10, .3, .3, .012), (s * .96 + L_ * .05, -.16, t), (0, L_ * 55, 0), .42))
            V += [ponta((s * .96, -.13, t), (s * (.96 + .11 * (1 if k % 2 else -1)), -.19, t + .05), .035, .025) for k, t in enumerate(z[3:-2:3])]
        for sg in (-1, 1):
            x = np.linspace(-.86, .86, 40); zz = sg * (h - .175); V.append(tubo_malha_([(t, -.14, zz + .035 * math.sin(k * .9)) for k, t in enumerate(x)], [.020] * 40, 8))
            for k, t in enumerate(x[2:-2:4]): FO.append(poe(infla(lambda X, Z: np.maximum(np.hypot(X - .30, Z) - .36, np.hypot(X + .30, Z) - .36), .06, .10, .3, .3, .012), (t, -.16, zz + (.04 if k % 2 else -.04)), (0, 30 + 60 * (k % 2), 0), .34))
        objeto('vinha', solta(V), fi); objeto('folha', solta(FO), m_ouro('#1c3a2a', '#5a8a58', '#e0e8a0', zinabre=.5)); objeto('no', solta([poe(aro((0, 0, 0), .10, .035, 'y'), (x, -.15, z)) for _, _, x, z in cantos(h, .97, .18)] + [poe(bola_(.06, (0, 0, 0), (1, .7, 1)), (x, -.17, z)) for _, _, x, z in cantos(h, .97, .18)]), fi)
    moldura(351, (34, 35, 206, 266), (36, 283, 204, 322), br, fi, m_ouro('#120a06', '#3a2414', '#7a5030', zinabre=.5), enf); frente_(2.40, 3.51, arg('px', '720'))
def carta_ouro():
    ou = m_ouro('#5a3008', '#d8962a', '#fff0b8', zinabre=.05, rug=(.18, .38)); fi = m_ouro('#7a4208', '#e8a228', '#f4bc50', zinabre=0, rug=(.16, .32))
    def enf(a, b, c, d, h):
        L, E = [], []
        for s in (-1, 1):
            L.append(torno([(0, -1.25), (.085, -1.25), (.085, -1.16), (.055, -1.10), (.055, .92), (.085, .98), (.085, 1.06), (0, 1.06)], 24, (s * .965, -.10, .02), 2)); L += [poe(aro((0, 0, 0), .062, .020), (s * .965, -.10, z)) for z in (-.62, -.05, .52)]
            t = np.linspace(0, 1, 70); L.append(tubo_malha_([(s * .965 + .068 * math.cos(u * 26), -.10 + .068 * math.sin(u * 26), -1.08 + 1.98 * u) for u in t], [.014] * 70, 6))
            L.append(ponta((s * .965, -.12, 1.08), (s * .965, -.16, 1.42), .07, .06)); L += [voluta(s * .66, h - .18, .11, s), voluta(s * .44, h - .17, .09, -s), voluta(s * .965, 1.60 - .18, .0001, s)][:2]
            E += [voluta(s * .70, -h + .17, .10, s), voluta(s * .46, -h + .17, .085, -s), voluta(s * .25, -h + .17, .07, s)]; E.append(ponta((0, -.16, -h + .09), (0, -.20, -h + .30), .08, .05)) if s > 0 else None
            L += [extruda(lambda X, Z: np.maximum(np.maximum(-(np.hypot(X - s * .36, Z - a[1] + .52) - .52), np.abs(X - s * .62) - .255), np.abs(Z - a[1] + .25) - .27), .05, .025, 1.3, h, .010, y=-.06)]
        for _, sz, x, z in cantos(h, 1.0, .18): E += [poe(p, (x, -.16, z)) for p in estrela_(.19, 8, .05)]
        C = [ponta((x, -.17, h - .16), (x * 1.25, -.20, h - .16 + t), .07, .05) for x, t in ((-.26, .07), (-.13, .11), (0, .15), (.13, .11), (.26, .07))]; C.append(extruda(lambda X, Z: sd_caixa(X, Z, 0, h - .16, .34, .055, .03), .06, .03, .6, h + .2, .010, y=-.17))
        objeto('coluna', solta(L), fi); objeto('estrela', solta(E), fi); objeto('coroa', solta(C), fi); objeto('rubi', solta([frente(poe(gema(.115, .8, 8, .5), (0, 0, 0)), 0, -.24, h - .16)] + [poe(gema(.05, .8, 8, .5), (x, -.22, z), (90, 0, 0)) for _, _, x, z in cantos(h, 1.0, .18)]), m_pedra('#5a0008', '#ff2030', 1.1), False)
    moldura(363, (34, 46, 206, 280), (36, 296, 204, 332), ou, fi, m_ouro('#1c0e04', '#4a2c0c', '#8a6020', zinabre=0), enf, .05, .06); frente_(2.40, 3.63, arg('px', '720'))
def carta_arcana():
    fe = m_ferro('#0c0a14', '#2a2438', '#9a8cc8', rug=(.20, .42)); fi = m_ferro('#241640', '#5a3c98', '#8a68d0', rug=(.18, .36)); lu = m_luz('#b060ff', 2.6)
    def enf(a, b, c, d, h):
        L, E, S = [], [], []
        for s in (-1, 1):
            for k, z in enumerate(np.linspace(-1.20, 1.10, 9)): g = [[(-.03, -.07), (0, .0), (-.03, .07), (.04, .03)], [(.0, -.08), (.0, .08)], [(-.035, .06), (.035, .06), (-.03, -.06), (.04, -.06)], [(-.03, -.07), (.035, 0), (-.03, .07)], [(-.03, .0), (.0, .07), (.035, .0), (.0, -.07), (-.03, 0)]][(k + (s > 0) * 2) % 5]; S.append(tubo_malha_([(s * .985 + x * s, -.125, z + y) for x, y in g], [.013] * len(g), 6))
            L += [ponta((s * 1.06, -.06, z), (s * 1.19, -.10, z + .10), .05, .05) for z in np.linspace(-1.35, 1.25, 7)]; L += [viva([(s * .88, -.14, h - .22), (s * .55, -.18, h - .12), (s * .30, -.17, h - .20), (s * .17, -.16, h - .05)], .034, .020), viva([(s * .9, -.14, -h + .22), (s * .5, -.18, -h + .12), (s * .18, -.16, -h + .20)], .030, .014)]
        for _, sz, x, z in cantos(h, .99, .18): E += [poe(prisma(6, .05, .075, 0, .10, .22)[0], (x + dx, -.14, z), (50, g, 0)) for dx, g in ((0, 0), (-.06, -40), (.06, 40))]
        E.append(poe(prisma(6, .09, .13, 0, .18, .36)[0], (0, -.20, h - .36))); E += [poe(prisma(6, .045, .07, 0, .12, .25)[0], (s * .12, -.18, h - .34), (0, s * 32, 0)) for s in (-1, 1)]
        objeto('ferro', solta(L), fe); objeto('filete2', solta([extruda(lambda X, Z: np.abs(np.abs(X) + np.abs(Z - h + .21) - .24) - .020, .05, .02, .6, h + .2, .010, y=-.15)]), fi); objeto('cristal', solta(E), m_pedra('#3a0a8a', '#b860ff', 1.5), False); objeto('runa', solta(S), lu)
    moldura(363, (33, 46, 207, 283), (36, 298, 204, 334), fe, fi, m_ferro('#060409', '#120e1a', '#282038'), enf, .05, .04); frente_(2.40, 3.63, arg('px', '720'))
# ---------------------------------------------------------------- estandartes (256 x 512, sem o mastro: o mastro é do cenário)
ONDA = lambda x, z: .10 * np.sin(x * 4.2 + z * .6) * (1 - .25 * z) + .05 * np.sin(x * 9 + 1 + z * 1.3)
def ondula(m, k=1.0, y=0.0): v = np.array(m[0], F); v[:, 1] += (k * ONDA(v[:, 0], v[:, 2]) + y).astype(F); return v, m[1], m[2]
def maior(k, z0):
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.name.split('.')[0] not in ('pano', 'listra', 'fio', 'franja', 'mastro'): o.scale = (k, k, k); o.location = (0, -.02, z0 * (1 - k) + .12)
def estandarte(c0, c1, c2, fio, emblema, larg=1.20, alto=2.50, bico=.62, ponta_=False, mastro=False, listra=None, franja=False, zoom=1.32):
    P = [(-larg, alto), (larg, alto), (larg, -alto + (bico if ponta_ else 0)), (0, -alto + (0 if ponta_ else bico)), (-larg, -alto + (bico if ponta_ else 0))]; f = lambda X, Z: sd_poly(X, Z, P); k = lambda g, e, y=0, p=.014: ondula(extruda(g, e, .01, 1.34, 2.62, p), 1, y)
    objeto('pano', k(lambda X, Z: f(X, Z) + .02, .02), m_tecido(c0, c1, c2, trama=60)); ou = fio
    if listra: objeto('listra', k(lambda X, Z: np.maximum(f(X, Z) + .06, listra[0](X, Z)), .022, -.012), listra[1])
    G = [k(lambda X, Z: np.abs(f(X, Z) + .05) - .045, .035, -.02), k(lambda X, Z: np.abs(f(X, Z) + .24) - .016, .03, -.02)]; Q = [np.array(a, float) for a in P + P[:1]]; C = []
    for a, b in zip(Q[:-1], Q[1:]):
        n = np.hypot(*(b - a)); t = np.linspace(.06, .94, int(n * 26)); d = (b - a) / n; nn = np.array((d[1], -d[0])); ce = a[None] + t[:, None] * (b - a)[None] + nn[None] * (.145 + .05 * np.sin(t * n * 11))[:, None]; C.append(tubo_malha_([(x, 0, z) for x, z in ce], [.012] * len(ce), 5))
    G += [ondula(c, 1, -.05) for c in C]; objeto('fio', solta(G), ou)
    if franja:
        q = []
        for a, b in zip(Q[2:-2], Q[3:-1]): q += [tubo_malha_([(x, 0, z), (x + .01, -.01, z - .22)], [.020, .026], 5) for x, z in (a + (b - a) * t for t in np.linspace(0, 1, 26))]
        objeto('franja', solta([ondula(a, 1, -.01) for a in q]), m_cera('#6a4010', '#d8a040', '#2a1404'))
    if mastro: objeto('mastro', solta([tubo_malha_([(-1.27, -.16, alto + .02), (1.27, -.16, alto + .02)], [.05, .05], 10)] + [poe(bola_(.085), (s * 1.24, -.16, alto + .02)) for s in (-1, 1)]), ou)
    emblema(); maior(zoom, .2); frente_(2.56, 5.12, arg('px', '512'), expo=.30)
OURO_E = lambda: m_ouro('#6a3c08', '#e0a030', '#f8cc68', zinabre=0, rug=(.2, .4))
def plano(f, e=.05, y=-.10, q=.03, l=1.2, a=1.4, p=.012): return ondula(extruda(f, e, q, l, a, p), .6, y)
def estandarte_espadas():
    def emb():
        A, B, C = [], [], []
        for s in (-1, 1):
            g = lambda m, y=-.18: poe(m, (0, y - (.07 if s > 0 else 0), .30), (0, s * 34, 0)); A.append(g(infla(lambda X, Z: sd_poly(X, Z, [(-.085, -.62), (.085, -.62), (.075, .92), (0, 1.14), (-.075, .92)]), .07, .09, .3, 1.3, .010))); B.append(g(extruda(lambda X, Z: sd_poly(X, Z, [(-.34, -.72), (-.30, -.60), (0, -.66), (.30, -.60), (.34, -.72), (0, -.78)]) - .015, .06, .03, .5, 1.3, .010))); C.append(g(tubo_malha_([(0, 0, -.74), (0, 0, -1.02)], [.05, .042], 10))); B.append(g(bola_(.085, (0, 0, -1.08))))
        objeto('lamina', solta(A), m_lamina('#4a525e', '#b0bcc8', '#ffffff')); objeto('guarda', solta(B), OURO_E()); objeto('punho', solta(C), m_couro('#1a0a06', '#5a2414', '#b87048'))
    estandarte('#3a0408', '#9a1420', '#e85848', OURO_E(), emb, zoom=1.42)
def estandarte_lua():
    def emb(): objeto('lua', plano(lambda X, Z: np.maximum(np.hypot(X + .04, Z - .18) - .62, -(np.hypot(X - .24, Z - .30) - .54)), .07, -.12, .05), m_prata('#5a6a88', '#c8d8f0', '#ffffff')); objeto('astro', solta([poe(estrela(4, r, r * .26, r * .3), (x, -.16 + .6 * float(ONDA(x, z)), z)) for x, z, r in ((.34, .44, .24), (.66, -.06, .12), (-.66, 1.00, .15), (.18, 1.16, .12), (-.60, -.66, .11), (.56, -.72, .15), (.72, .94, .12))]), m_prata('#6a7a98', '#e0ecff', '#ffffff'))
    estandarte('#04123a', '#1c4490', '#6a98e0', m_prata('#5a6a88', '#a8b8d0', '#c8d4e8'), emb, zoom=1.26)
def estandarte_sol():
    def emb(): ou = OURO_E(); objeto('sol', solta([plano(lambda X, Z: np.hypot(X, Z - .24) - .36, .10, -.14, .07)] + [poe(ponta((math.cos(a) * .40, 0, math.sin(a) * .40), (math.cos(a) * (.92 if k % 2 == 0 else .68), 0, math.sin(a) * (.92 if k % 2 == 0 else .68)), .13, .06, (math.sin(a) * .10 * (k % 2 - .5), 0, -math.cos(a) * .10 * (k % 2 - .5))), (0, -.14, .24)) for k, a in enumerate(np.arange(16) * np.pi / 8)]), ou); objeto('fenda', solta([poe(tubo_malha_([(s * .07, 0, .07), (s * .15, 0, .11), (s * .23, 0, .07)], [.016, .024, .012], 6), (0, -.28, .24)) for s in (-1, 1)] + [poe(tubo_malha_([(0, 0, .05), (.0, -.02, -.07), (-.04, 0, -.09)], [.014, .022, .010], 6), (0, -.28, .24)), poe(tubo_malha_([(-.10, 0, -.17), (0, 0, -.20), (.10, 0, -.17)], [.010, .020, .010], 6), (0, -.28, .24))]), m_liso('#4a2404', .6, 0, 0))
    estandarte('#6a3a04', '#c88a1c', '#ffd870', m_ouro('#5a2c04', '#a8640c', '#ffe090', zinabre=0), emb)
def estandarte_torre():
    def emb():
        f = lambda X, Z: np.minimum(np.minimum(sd_poly(X, Z, [(-.36, -.72), (.36, -.72), (.30, .66), (-.30, .66)]), sd_caixa(X, Z, 0, .76, .40, .12, .02)), np.minimum(np.minimum(sd_caixa(X, Z, -.32, .96, .08, .12, .01), sd_caixa(X, Z, 0, .96, .08, .12, .01)), sd_caixa(X, Z, .32, .96, .08, .12, .01))); g = lambda X, Z: np.maximum(f(X, Z), -np.minimum(np.minimum(sd_caixa(X, Z, 0, .28, .055, .13, .05), sd_caixa(X, Z, .0, -.10, .05, .09, .05)), sd_caixa(X, Z, 0, -.62, .13, .20, .10)))
        objeto('torre', plano(g, .10, -.14, .03), m_rocha('#4a443c', '#b0a694', '#f4ecd8', '#14100a', esc=2.4)); objeto('vao', plano(lambda X, Z: f(X, Z) + .05, .02, -.06), m_liso('#0c0a08', .9, 0, 0)); objeto('fiada', solta([ondula(tubo_malha_([(x, 0, z) for x in np.linspace(-.33, .33, 12)], [.012] * 12, 5), .6, -.245) for z in (-.34, .02, .46)]), m_rocha('#2a2620', '#6a6254', '#b0a690'))
    estandarte('#04200e', '#1c5a30', '#68a870', OURO_E(), emb)
def estandarte_escuridao():
    def emb():
        r = np.random.RandomState(4); E = []
        for k in range(3): a = np.linspace(0, 2 * np.pi, 60); E.append(tubo_malha_([(math.cos(t) * (.60 + .05 * math.sin(t * 5 + k * 2.1)), -.16 + .05 * math.cos(t * 5 + k * 2.1), .2 + math.sin(t) * (.60 + .05 * math.sin(t * 5 + k * 2.1))) for t in a], [.035] * 60, 7))
        E += [ponta((math.cos(t) * .60, -.16, .2 + math.sin(t) * .60), (math.cos(t + .2) * (.60 + q), -.20, .2 + math.sin(t + .2) * (.60 + q)), .07, .05) for t, q in zip(np.linspace(0, 2 * np.pi, 20)[:-1], r.choice((.20, .24, -.16), 19))]; objeto('espinho', solta(E), m_ferro('#0c0a10', '#3a3444', '#b0a4c8')); objeto('breu', plano(lambda X, Z: np.hypot(X, Z - .2) - .56, .03, -.08), m_breu())
        objeto('olho', solta([plano(lambda X, Z: np.maximum(np.maximum(np.hypot(X - s * .23, Z - .02) - .27, np.hypot(X - s * .23, Z - .40) - .27) if False else np.maximum(sd_poly(X, Z, [(s * .06, .13), (s * .20, .16), (s * .40, .36), (s * .22, .30)]), -9), -9), .04, -.13, .02) for s in (-1, 1)]), m_luz('#ff1408', 1.6)); objeto('pupila', solta([poe(bola_(.022, (0, 0, 0), (.6, .5, 2.2)), (s * .22, -.24, .235)) for s in (-1, 1)]), m_breu())
    estandarte('#14061e', '#3c1a5a', '#8a60b8', OURO_E(), emb, 1.02, 2.34, .60, True, True, (lambda X, Z: .56 - np.abs(X), m_tecido('#08060c', '#1c1624', '#5a4c70', trama=60)), True)
def estandarte_luz():
    def emb(): objeto('sol', solta([plano(lambda X, Z: np.hypot(X, Z - .2) - .27, .09, -.14, .06)] + [poe(ponta((math.cos(a) * .30, 0, math.sin(a) * .30), (math.cos(a) * (.66 if k % 2 == 0 else .48), 0, math.sin(a) * (.66 if k % 2 == 0 else .48)), .10, .05), (0, -.15, .2)) for k, a in enumerate(np.arange(16) * np.pi / 8)]), OURO_E()); objeto('halo', poe(aro((0, 0, 0), .78, .028, 'y'), (0, -.16, .2)), m_luz('#7ac0ff', .9)); objeto('disco', plano(lambda X, Z: np.hypot(X, Z - .2) - .78, .02, -.07), m_tecido('#0c2a5a', '#3a78c0', '#b0dcff', trama=60))
    estandarte('#08204a', '#2a5490', '#7aa8e0', OURO_E(), emb, 1.02, 2.34, .60, True, True, (lambda X, Z: np.abs(X) - .38, m_tecido('#7a5010', '#d8a844', '#fff0b8', trama=60)), True, zoom=1.08)
def rosacea():
    """rosácea de pedra com vidro aceso: o jogo usa a figura sem sombra, então a luz já vem nela"""
    def vaz(X, Z):
        r, a = np.hypot(X, Z), np.arctan2(Z, X); w = np.abs(((a / (2 * np.pi) * 16) % 1) - .5) * 2 * np.pi / 16; ax, az = r * np.cos(w), r * np.sin(w); d = np.maximum(np.maximum(az - .030 - .118 * np.clip((ax - .42) / .50, 0, 1), .42 - ax), ax - .92); d = np.minimum(d, np.hypot(ax - .92, az) - .150); w2 = np.abs((((a / (2 * np.pi) * 16) + .5) % 1) - .5) * 2 * np.pi / 16; bx, bz = r * np.cos(w2), r * np.sin(w2); d = np.minimum(d, np.hypot(bx - 1.145, bz) - .070); d = np.minimum(d, np.hypot(ax - 1.165, az) - .050); w3 = np.abs(((a / (2 * np.pi) * 8) % 1) - .5) * 2 * np.pi / 8; cx, cz = r * np.cos(w3), r * np.sin(w3); return np.minimum(np.minimum(d, np.hypot(cx - .225, cz) - .068), r - .085)
    objeto('pedra', extruda(lambda X, Z: np.maximum(np.hypot(X, Z) - 1.285, -vaz(X, Z)), .09, .035, 1.32, 1.32, .0065), m_rocha('#2a2620', '#6a6052', '#b0a48c', '#0c0906', esc=1.6)); objeto('aro', solta([aro((0, -.09, 0), 1.25, .030, 'y'), aro((0, -.08, 0), .355, .026, 'y')]), m_rocha('#3a342c', '#8a7c66', '#d8caae', esc=2))
    V = ['#1030d0', '#d01818', '#e08a08', '#088a70', '#7018d0', '#d01818', '#1060d8', '#e0a010']
    for k in range(8):
        for raio, tam, q, n_ in ((.62, .21, 0, 16), (.95, .15, 3, 16), (1.145, .075, 5, 16)): objeto('vidro', solta([poe(bola_(tam, (0, 0, 0), (1, .06, .75 if q == 0 else 1)), (math.cos(a) * raio, .05 + .002 * q, math.sin(a) * raio), (0, -math.degrees(a), 0)) for a in [((j + (0 if q == 5 else .5)) * np.pi / 8) for j in (k, k + 8)]]), m_vitral(V[(k + q) % 8]))
        objeto('vidro', solta([poe(bola_(.055, (0, 0, 0), (1, .06, 1)), (math.cos((j + .5) * np.pi / 8) * 1.165, .05, math.sin((j + .5) * np.pi / 8) * 1.165)) for j in (k, k + 8)]), m_vitral('#ffd060')); a = (k + .5) * np.pi / 4; objeto('vidro', poe(bola_(.075, (0, 0, 0), (1, .1, 1)), (math.cos(a) * .225, .05, math.sin(a) * .225)), m_vitral(V[k]))
    objeto('centro', poe(bola_(.10, (0, 0, 0), (1, .1, 1)), (0, .05, 0)), m_vitral('#ffb820')); frente_(2.60, 2.60, arg('px', '768'), expo=-.1, vista='Standard', forca=1.0)
def CAIXA_(t): from faixas import CUBO; return poe((CUBO[0] * np.array(t, F) * 2, CUBO[1], CUBO[2]), (0, 0, 0))
def m_vitral(c): m = Material('vitral'); r = m.barulho(9, 3, .5); return m.liga(m.no('Emission', {'Color': m.mistura(m.faixa(r, .35, .70), cor(c), cor('#fff0c0') if False else tuple(min(1, x * 1.9 + .06) for x in cor(c)[:3]) + (1,)), 'Strength': m.faixa(r, .30, .70, .55, 1.25)}).outputs[0])
def tabua_templo():
    """a tábua de pedra do Templo do Eco: miolo liso e claro (o texto é escrito por cima)"""
    pe = m_rocha('#6a665e', '#b4aea2', '#f0ebe0', '#2a2620', esc=.9); objeto('tabua', extruda(lambda X, Z: sd_caixa(X, Z, 0, 0, 5.05, 1.54, .10), .10, .05, 5.2, 1.7, .022, .01), pe); objeto('borda', extruda(lambda X, Z: np.maximum(sd_caixa(X, Z, 0, 0, 5.00, 1.50, .10), -sd_caixa(X, Z, 0, 0, 4.44, .98, .05)), .12, .05, 5.2, 1.7, .018, .008, y=-.10), m_rocha('#5a564e', '#9c968a', '#e4ded0', '#201c18', esc=1.2)); L = []
    for s in (-1, 1):
        for k, x in enumerate(np.linspace(-4.3, 4.3, 30)):
            if abs(x) > .62 or s < 0: L.append(tubo_malha_([(x, -.235, s * 1.08), (x + .05, -.25, s * 1.22), (x - .03, -.235, s * (1.40 if k % 2 else 1.32))], [.030, .024, .006], 6))
        for k, z in enumerate(np.linspace(-.82, .82, 7)): L.append(tubo_malha_([(s * 4.55, -.235, z), (s * 4.70, -.25, z + .04), (s * (4.90 if k % 2 else 4.82), -.235, z - .02)], [.030, .024, .006], 6))
    objeto('veio', solta(L), m_luz('#3a9aa0', .9)); objeto('olho', solta([extruda(lambda X, Z: np.abs(np.maximum(np.hypot(X, Z - .84) - .62, np.hypot(X, Z - 1.64) - .62)) - .035, .06, .02, 1.0, 1.7, .012, y=-.24), poe(aro((0, 0, 0), .13, .025, 'y'), (0, -.25, 1.24))]), m_rocha('#6a665e', '#c0baac', '#fff8ec')); objeto('iris', poe(bola_(.10, (0, 0, 0), (1, .5, 1)), (0, -.24, 1.24)), m_luz('#50e0d8', 2.2)); frente_(10.24, 3.18, arg('px', '1536'), expo=.75)
P_ = {n: f for n, f in globals().items() if n.startswith(('carta_', 'estandarte_')) or n in ('rosacea', 'tabua_templo')}
#FIM
if __name__ == '__main__': limpa(); P_[arg('peca')]()
