# O barro dos NPCs esculpidos (31/12/2026). O Rone, do Guardião do Limiar: "ficou sensacional vamos fazer mais [...] daquela".
# Ferramentas de forma e de material, em cima da oficina do kit (kravenox-jogar, ramo claude/project-thread-9p425r, pasta kit-kravenox/herois/fonte):
#   KIT=/caminho/kit-kravenox python3 morvan.py ...
# Medidas: as MESMAS do boneco do jogo (3d/gente3d.js): 1,95 de altura, pés no 0. Aqui x = lado, y = para trás, z = para cima; no jogo (x, z, -y).
# A mão direita da pessoa fica em x negativo. Assim a escultura usa os ossos e os gestos que o jogo já tem.
import math, os, sys
import numpy as np
KIT = os.environ.get('KIT', '/home/user/oficina/kit-kravenox'); sys.path.append(os.path.join(KIT, 'herois', 'fonte'))
import oficina
from oficina import Volume, Material, F, arg, bpy, cor, curva, limpa, luz, ndimage, objeto, junta
from mathutils import Vector
PI, LADOS = math.pi, (-1, 1)


def liso(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
def vira(m): return m[0], np.asarray(m[1])[:, ::-1], m[2] if len(m) > 2 else {}
class Barro(Volume):
    """Volume da oficina com faces para fora, contas com o ponto e achar a pele"""
    def malha(self, campos=None, solta=.02): return vira(Volume.malha(self, campos, solta))
    def grade(self): return np.meshgrid(*self.eixos, indexing='ij')
    def par(self, f): [f(l) for l in LADOS]; return self
    def soma(self, d): self.D += np.asarray(d, F); return self
    def poco(self, p, n, r, alto):
        """empurra (alto < 0) ou puxa a pele perto de p, com raio r"""
        X, Y, Z = self.grade(); self.D -= (alto * np.exp(-(((X - p[0]) / r) ** 2 + ((Y - p[1]) / r) ** 2 + ((Z - p[2]) / r) ** 2) * 1.6)).astype(F); return self
    def ler(self, P): return ndimage.map_coordinates(self.D, ((np.asarray(P, float) - self.lo) / self.h).reshape(-1, 3).T, order=1, mode='nearest').reshape(np.asarray(P).shape[:-1])
    def pele(self, a, z, eixo=(0, .02), r1=.34, n=240):
        """o ponto da pele na direção a (graus: 0 é a frente, + é a direita de quem olha) e altura z"""
        a, z = np.broadcast_arrays(np.radians(np.asarray(a, float)), np.asarray(z, float)); d = np.stack([np.sin(a), -np.cos(a), 0 * a], -1); r = np.linspace(r1, .0, n); P = np.array((*eixo, 0.)) + d[..., None, :] * r[:, None]; P[..., 2] = z[..., None]; k = np.argmax(self.ler(P) < 0, -1); return np.take_along_axis(P, k[..., None, None], -2)[..., 0, :]
    def normal(self, P): e = self.h * 1.5; g = np.stack([self.ler(np.asarray(P) + np.eye(3)[i] * e) - self.ler(np.asarray(P) - np.eye(3)[i] * e) for i in range(3)], -1); return g / (np.linalg.norm(g, axis=-1, keepdims=True) + 1e-9)


# ---------------------------------------------------------------- malhas diretas
def tira(C, W, N, larg, fundo, m=20, sulcos=0, fundura=.0, sem=0, fecha=True):
    """fita cheia ao longo de C: W = para o lado, N = para fora (um por ponto); larg e fundo = meia largura e meia grossura em cada ponto"""
    n = len(C); a = np.linspace(0, 2 * PI, m, endpoint=False); f = np.random.RandomState(sem).uniform(0, 6.28, 3); g = 1 - fundura * (np.abs(np.sin(a * sulcos / 2 + f[0])) ** 3) if sulcos else np.ones(m); c, s = np.cos(a) * g, np.sin(a) * g
    V = C[:, None] + W[:, None] * (c * np.asarray(larg)[:, None])[..., None] + N[:, None] * (s * np.asarray(fundo)[:, None])[..., None]; t = np.linspace(0, 1, n); i, j = np.meshgrid(np.arange(n - 1), np.arange(m), indexing='ij'); k = (j + 1) % m; p, q, r, u = i * m + j, i * m + k, (i + 1) * m + k, (i + 1) * m + j; Fc = np.concatenate([np.stack([p, q, r], -1).reshape(-1, 3), np.stack([p, r, u], -1).reshape(-1, 3)]); V = np.concatenate([V.reshape(-1, 3), C[:1], C[-1:]]); A = n * m; j = np.arange(m); k = (j + 1) % m; Fc = np.concatenate([Fc, np.stack([0 * j + A, k, j], -1), np.stack([0 * j + A + 1, (n - 1) * m + j, (n - 1) * m + k], -1)])
    # as faces para fora
    v0, v1, v2 = V[Fc[:, 0]], V[Fc[:, 1]], V[Fc[:, 2]]; Fc = Fc if np.einsum('ij,ij->', v0 - V.mean(0), np.cross(v1 - v0, v2 - v0)) > 0 else Fc[:, ::-1]
    return V.astype(F), Fc, {'comp': np.concatenate([np.repeat(t, m), [0, 1]]), 'fio': np.concatenate([np.tile((g - 1 + fundura) / max(fundura, 1e-6), n), [0, 0]]), 'tom': np.full(len(V), np.random.RandomState(sem + 991).uniform())}
def mecha(pts, larg, fundo, fora, sem=0, n=26, m=18, sulcos=5, fundura=.20, base=.62, gordo=.35):
    """mecha de cabelo ou barba: chata, riscada, cheia no meio e fina na ponta. fora = para onde a pele aponta"""
    C = curva([tuple(p) for p in pts], max(3, n // (len(pts) - 1))); t = np.linspace(0, 1, len(C)); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9; N = np.broadcast_to(np.asarray(fora, float), C.shape).copy(); N -= T * (N * T).sum(1, keepdims=True); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; W = np.cross(T, N)
    p = np.where(t < gordo, base + (1 - base) * liso(t / gordo), np.maximum(1 - np.clip((t - gordo) / (1 - gordo), 0, 1) ** 1.9, .0) ** .85); return tira(C, W, N, larg * p + 1e-4, fundo * p + 1e-4, m, sulcos * 2, fundura, sem)
def cano(pts, raios, m=16, n=10):
    C = curva([tuple(p) for p in pts], n); t = np.linspace(0, 1, len(C)); r = np.interp(t, np.linspace(0, 1, len(raios)), raios); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9; u = np.cross(T[0], (.31, .77, .21)); u /= np.linalg.norm(u); U = [];
    for q in T: u = u - q * (u @ q); u /= np.linalg.norm(u) + 1e-9; U.append(u)
    U = np.array(U); return tira(C, U, np.cross(T, U), r, r, m)
def globo(c, r, m=40, n=28, polo=(0, -1, 0)):
    """bola com o polo virado para 'polo'; 'comp' = ângulo até o polo (radianos), 'volta' = ângulo em volta"""
    r = np.array([r] * 3 if np.isscalar(r) else r, float); th, ph = np.linspace(0, PI, n), np.linspace(0, 2 * PI, m, endpoint=False); z = np.array(polo, float); z /= np.linalg.norm(z); x = np.cross(z, (.0, .1, 1)); x /= np.linalg.norm(x); y = np.cross(z, x); D = np.array([[math.sin(a) * math.cos(b) * x + math.sin(a) * math.sin(b) * y + math.cos(a) * z for b in ph] for a in th]); V = np.asarray(c) + D * r
    i, j = np.meshgrid(np.arange(n - 1), np.arange(m), indexing='ij'); k = (j + 1) % m; p, q, s, u = i * m + j, i * m + k, (i + 1) * m + k, (i + 1) * m + j; Fc = np.concatenate([np.stack([p, s, q], -1).reshape(-1, 3), np.stack([p, u, s], -1).reshape(-1, 3)]); V = V.reshape(-1, 3); v0, v1, v2 = V[Fc[:, 0]], V[Fc[:, 1]], V[Fc[:, 2]]; Fc = Fc if np.einsum('ij,ij->', v0 - V.mean(0), np.cross(v1 - v0, v2 - v0)) > 0 else Fc[:, ::-1]
    return V.astype(F), Fc, {'comp': np.repeat(th, m), 'volta': np.tile(ph, n)}
def torno(perfil, m=64, c=(0, 0, 0), n=1):
    """peça de torno em volta de z; perfil = [(raio, z)...] de baixo para cima, por fora"""
    P = np.array(perfil, float) if n == 1 else curva([(r, z, 0) for r, z in perfil], n)[:, :2]; a = np.linspace(0, 2 * PI, m, endpoint=False); V = np.stack([P[:, :1] * np.cos(a), P[:, :1] * np.sin(a), np.repeat(P[:, 1:], m, 1)], -1) + np.array(c, float); k = len(P); i, j = np.meshgrid(np.arange(k - 1), np.arange(m), indexing='ij'); q = (j + 1) % m; p, s, r, u = i * m + j, i * m + q, (i + 1) * m + q, (i + 1) * m + j; return V.reshape(-1, 3).astype(F), np.concatenate([np.stack([p, s, r], -1).reshape(-1, 3), np.stack([p, r, u], -1).reshape(-1, 3)]), {}
def espelho(m): v = np.array(m[0]); v[:, 0] *= -1; return v, np.asarray(m[1])[:, ::-1], m[2] if len(m) > 2 else {}
def une(L):
    """junta malhas com atributos diferentes (o que falta vira 0)"""
    ks = sorted({k for m in L for k in (m[2] if len(m) > 2 else {})}); return junta([(m[0], m[1], {k: (m[2] if len(m) > 2 else {}).get(k, np.zeros(len(m[0]), F)) for k in ks}) for m in L])


# ---------------------------------------------------------------- materiais (esc: quanto a textura encolhe)
def sombra(m, d=.03, am=8): return m.no('AmbientOcclusion', {'Distance': d}, samples=am).outputs['AO']
def lugar(m): return m.no('NewGeometry').outputs['Position']
def fim(m, x, rug, alt=None, forca=.4, dist=.002, metal=0.0, **k):
    e = {'Base Color': x, 'Roughness': rug, 'Metallic': metal, **k}
    if alt is not None: e['Normal'] = m.relevo(alt, forca, dist)
    return m.liga(m.no('BsdfPrincipled', e).outputs[0])
def m_pele(base='#c8b8a8', viva='#b06a58', funda='#6a4a50', labio='#9a6258', velho=.0, nome='pele'):
    m = Material(nome); n1, n2, n3 = m.barulho(9, 5, .6, .4), m.barulho(60, 6, .65), m.barulho(420, 3, .6); A = m.atributo; x = m.mistura(m.faixa(n1, .3, .7), m.mistura(.10, cor(base), cor('#4a3c40')), m.mistura(.16, cor(base), cor('#fff6f0'))); x = m.mistura(m.conta('MULTIPLY', A('viva'), m.faixa(n2, .3, .7, .35, .85)), x, cor(viva)); x = m.mistura(m.conta('MULTIPLY', A('olheira'), .62), x, cor(funda)); x = m.mistura(m.conta('MULTIPLY', A('labio'), .85), x, cor(labio)); x = m.mistura(m.conta('MULTIPLY', A('oco'), .97), x, cor('#1c0a0c'))
    if velho: x = m.mistura(m.conta('MULTIPLY', m.faixa(m.barulho(38, 3, .5, .6), .62, .70), velho * .5), x, cor('#7a5442'))      # manchas da idade
    x = m.mistura(m.faixa(m.quina(), .40, .492, .55, 0), x, cor(funda)); x = m.mistura(m.faixa(m.quina(), .52, .60, 0, .28), x, cor('#ffeedd')); x = m.mistura(m.faixa(sombra(m, .02), .25, .85, .55, 0), x, cor('#4a2a2a'))
    return fim(m, x, m.faixa(n2, .3, .7, .42, .60), m.conta('ADD', m.conta('MULTIPLY', n3, .45), m.conta('MULTIPLY', n2, .8)), .35, .0016, **{'Subsurface Weight': .16, 'Subsurface Radius': (.020, .008, .005), 'Subsurface Scale': .5})
def m_olho(iris=('#1c0836', '#6a34bc', '#b47cf0'), branco='#cbbfba', luz_=.0, raio=.60, pupila=.23):
    """'comp' = ângulo até a pupila; 'volta' = ângulo em volta dela"""
    m = Material('olho'); r, v = m.atributo('comp'), m.atributo('volta'); ve = m.no('CombineXYZ', {'X': m.conta('MULTIPLY', m.conta('SINE', v), 3.2), 'Y': m.conta('MULTIPLY', m.conta('COSINE', v), 3.2), 'Z': m.conta('MULTIPLY', r, .9)}).outputs[0]; ra = m.barulho(3.4, 5, .7, .0, ve); b = m.mistura(m.conta('MULTIPLY', m.faixa(r, raio, 1.25), .55), cor(branco), cor('#b87a70')); veia = m.conta('MULTIPLY', m.faixa(m.conta('ABSOLUTE', m.conta('SUBTRACT', m.barulho(160, 4, .6, 1.4), .5)), .025, .0), m.faixa(r, raio + .05, 1.2, 0, .6)); b = m.mistura(veia, b, cor('#a03a34'))
    i = m.mistura(m.faixa(r, pupila, raio * .8), cor(iris[2]), cor(iris[1])); i = m.mistura(m.faixa(ra, .42, .62, .0, .75), i, cor(iris[2])); i = m.mistura(m.faixa(ra, .50, .34, .0, .70), i, cor(iris[0])); i = m.mistura(m.faixa(r, raio * .78, raio * .98), i, cor(iris[0])); x = m.mistura(m.faixa(r, raio + .015, raio - .015), b, i); x = m.mistura(m.faixa(r, pupila + .02, pupila - .02), x, cor('#050208'))
    e = {'Coat Weight': 1.0, 'Coat Roughness': .03}
    if luz_: e.update({'Emission Color': i, 'Emission Strength': m.conta('MULTIPLY', m.conta('MULTIPLY', m.faixa(r, raio, raio - .06), m.faixa(r, pupila, pupila + .05)), luz_)})
    return fim(m, x, .22, **e)
def m_pelo(escuro='#2e2a30', claro='#8a848c', branco='#c4bec4', nome='pelo'):
    """cabelo e barba esculpidos: 'fio' = 0 no fundo do risco, 'comp' = da raiz à ponta, 'tom' = cada mecha a sua cor"""
    m = Material(nome); f, c, t = (m.atributo(k) for k in ('fio', 'comp', 'tom')); n = m.barulho(26, 6, .65, .5); x = m.mistura(m.conta('ADD', m.conta('MULTIPLY', t, .65), m.conta('MULTIPLY', n, .35)), m.mistura(.35, cor(escuro), cor(claro)), cor(claro)); x = m.mistura(m.faixa(t, .80, .96, 0, .65), x, cor(branco)); x = m.mistura(m.conta('MULTIPLY', m.faixa(f, .75, .0), .55), x, cor(escuro)); x = m.mistura(m.faixa(c, .30, .0, .0, .75), x, cor(escuro)); x = m.mistura(m.faixa(m.quina(), .52, .62, 0, .5), x, cor(branco)); x = m.mistura(m.faixa(sombra(m, .025), .2, .9, .85, 0), x, m.mistura(.55, cor(escuro), cor('#000000'))); return fim(m, x, .48, m.conta('ADD', m.conta('MULTIPLY', f, .6), m.barulho(300, 3, .6)), .3, .0014, **{'Specular IOR Level': .35})
def m_pano(c0, c1, claro, trama=520, nome='pano', rug=.92, borda=None):
    """pano grosso; borda = (cor, atributo) para o debrum"""
    m = Material(nome); p = m.no('SeparateXYZ', {'Vector': lugar(m)}).outputs; t = m.conta('MULTIPLY', m.conta('SINE', m.conta('MULTIPLY', p[2], trama)), m.conta('SINE', m.conta('MULTIPLY', m.conta('ADD', p[0], m.conta('MULTIPLY', p[1], .7)), trama))); n, g = m.barulho(8, 8, .66, .5), m.barulho(46, 6, .7); x = m.mistura(m.faixa(n, .3, .7), cor(c0), cor(c1)); x = m.mistura(m.faixa(g, .55, .75, 0, .22), x, cor(claro)); x = m.mistura(m.faixa(m.quina(), .505, .57, 0, .60), x, cor(claro))
    if borda: x = m.mistura(m.faixa(m.atributo(borda[1]), .45, .55), x, m.mistura(m.faixa(m.quina(), .50, .56), cor(borda[0]), cor(borda[2])))
    x = m.mistura(m.faixa(sombra(m, .05), .15, .9, .90, 0), x, cor('#030206')); return fim(m, x, rug, m.conta('ADD', m.conta('MULTIPLY', t, .22), g), .45, .0022, **{'Sheen Weight': .2})
def m_couro(c0='#1a1210', c1='#3e2a20', quina='#8a6248', nome='couro'):
    m = Material(nome); n1, n2, n3 = m.barulho(10, 7, .62, .5), m.barulho(120, 6, .66), m.barulho(34, 5, .7, 1.2); x = m.mistura(m.faixa(n1, .3, .7), cor(c0), cor(c1)); x = m.mistura(m.faixa(m.quina(), .505, .57, 0, .8), x, cor(quina)); x = m.mistura(m.faixa(sombra(m, .03), .2, .9, .92, 0), x, cor('#040202')); return fim(m, x, m.faixa(n2, .3, .7, .42, .68), m.conta('ADD', n2, m.conta('MULTIPLY', n3, .7)), .5, .0022)
def m_aco(c0='#25232e', c1='#4d4a5c', quina='#c6c2da', sujo='#07060b', rug=(.24, .46), nome='aco', gravado=None, risco=1.0, ferrugem=0.0):
    """aço usado: riscos, quina polida, sujeira no canto. gravado = cor do atributo 'grava' (filete ou desenho)"""
    m = Material(nome); n1, n2 = m.barulho(9, 8, .64, .5), m.barulho(80, 7, .68); q, o = m.quina(), sombra(m, .035); L = []
    for k, (g, s) in enumerate((((.4, .2, 1.1), 1.0), ((-.9, .7, .5), 1.7), ((1.3, -.6, 2.2), 2.4))): v = m.no('Mapping', {'Vector': lugar(m), 'Rotation': g, 'Scale': (30 * s, 30 * s, 4.5 * s)}).outputs[0]; r = m.no('TexNoise', {'Vector': v, 'Scale': 3.2, 'Detail': 1}).outputs[0]; L.append(m.conta('MULTIPLY', m.faixa(m.conta('ABSOLUTE', m.conta('SUBTRACT', r, .5)), .010, .0), m.faixa(m.barulho(13 + k * 3, 4, .6, .6 * k), .52, .64)))
    r = m.conta('MULTIPLY', m.conta('MAXIMUM', m.conta('MAXIMUM', L[0], L[1]), L[2]), risco); x = m.mistura(m.faixa(n1, .30, .70), cor(c0), cor(c1)); x = m.mistura(m.conta('MULTIPLY', m.faixa(m.barulho(4, 5, .6, .8), .46, .68), .30), x, cor(quina)); x = m.mistura(m.conta('MULTIPLY', m.faixa(q, .506, .575), m.faixa(n2, .30, .62, .35, 1)), x, cor(quina)); x = m.mistura(m.conta('MULTIPLY', r, .5), x, cor(quina))
    if gravado: x = m.mistura(m.faixa(m.atributo('grava'), .4, .6), x, m.mistura(m.faixa(q, .505, .56), cor(gravado[0]), cor(gravado[1])))
    if ferrugem: x = m.mistura(m.conta('MULTIPLY', m.faixa(m.conta('ADD', m.barulho(6, 8, .7, .8), m.conta('MULTIPLY', o, -.25)), .34, .48), ferrugem), x, m.mistura(m.barulho(50, 6, .7), cor('#5a3018'), cor('#1c0c06')))
    x = m.mistura(m.faixa(o, .18, .92, .95, 0), x, cor(sujo)); return fim(m, x, m.faixa(m.barulho(24, 7, .66), .3, .7, *rug), m.conta('SUBTRACT', m.conta('MULTIPLY', n2, .5), m.conta('MULTIPLY', r, .5)), .35, .0018, .95)
def m_luz(c, f=1.0, base=None, nome='luz'): m = Material(nome); return m.liga(m.no('BsdfPrincipled', {'Base Color': cor(base or c), 'Roughness': .12, 'Emission Color': cor(c), 'Emission Strength': f, 'Coat Weight': .6}).outputs[0])
def m_osso(c0='#8a7650', c1='#e4d8ba', nome='dente'): m = Material(nome); return fim(m, m.mistura(m.faixa(sombra(m, .010), .2, .9), cor('#3a2418'), m.mistura(m.barulho(60, 4), cor(c0), cor(c1))), .30)
