# O esqueleto do jogo (3d/gente3d.js, OSSOS) na escultura: quem segue quem, e a pose. Aqui x = lado, y = para trás, z = para cima;
# no jogo é (x, z, -y). Os seis últimos são do rosto e só existem nos NPCs esculpidos (3d/esculpidos.js).
from cara import *
_g = [('corpo', None, 0, 0, 0), ('quadril', 0, 0, .88, 0), ('peito', 1, 0, 1.06, 0), ('cabeca', 2, 0, 1.50, .01), ('bracoD', 2, -.21, 1.385, 0), ('anteD', 4, -.268, 1.125, 0), ('maoD', 5, -.292, .885, .015), ('bracoE', 2, .21, 1.385, 0), ('anteE', 7, .268, 1.125, 0), ('maoE', 8, .292, .885, .015), ('pernaD', 1, -.10, .86, 0), ('canelaD', 10, -.108, .47, 0), ('pernaE', 1, .10, .86, 0), ('canelaE', 12, .108, .47, 0), ('saia', 1, 0, .72, 0), ('capa', 2, 0, 1.42, -.13), ('solto', 0, 0, 1.2, .3), ('solto2', 0, 0, 1.2, .3)]
_o = OLHO; _g += [('queixo', 3, 0, DOBRA_QUEIXO[2], -DOBRA_QUEIXO[1])] + [(n + L, 3, l * _o['x'], _o['z'], -_o['y']) for n in ('olho', 'palp') for l, L in ((-1, 'D'), (1, 'E'))] + [('sobr', 3, 0, 1.705, .02)] + [('barba', 3, 0, 1.512, .128)]
NOMES = [q[0] for q in _g]; PAI = [-1 if q[1] is None else q[1] for q in _g]; POS = np.array([(x, -z, y) for _, _, x, y, z in _g]); N_ = {n: i for i, n in enumerate(NOMES)}
def rampa(v, a, b): return liso((v - a) / (b - a))


def queixo(v, pescoco=True):
    """quanto cada ponto vai com o queixo: a fenda da boca separa; nos lados passa aos poucos; o pescoço fica"""
    x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; bl = BOCA['larg']; h = np.interp(y, [BOCA['y'], .022], [BOCA['z'], DOBRA_QUEIXO[2] - .012]); s = np.interp(x, [bl * .86, bl * 1.9], [.0014, .034]); w = liso((h - z) / s * .5 + .5)
    if pescoco: w = w * (1 - rampa(y, -.085, -.030) * rampa(z, 1.560, 1.520)) * (1 - rampa(z, 1.500, 1.470))
    return w
def pesos(parte, v):
    """[(osso, peso)...] de cada ponto da peça; quem não tem regra vai com o tronco"""
    x, y, z = v[:, 0], v[:, 1], v[:, 2]; u = np.ones(len(v)); L = parte[-1]; p = parte[:-1] if L in 'DE' and parte[:-1] in ('olho', 'palp', 'ombreira', 'cotovelo', 'braca', 'costas', 'manga', 'nu', 'barra', 'boca', 'mao', 'bota', 'sola', 'greva') else parte
    if p in ('olho', 'palp'): return [(p + L, u)]
    if p == 'pele': q = queixo(v); c = rampa(z, 1.455, 1.540); return [('cabeca', c * (1 - q)), ('queixo', c * q), ('peito', 1 - c)]
    if p in ('dente2', 'lingua'): return [('queixo', u)]
    if p in ('dente', 'bigode', 'cabelo', 'elmo', 'orelha', 'testeira', 'cravo', 'cilio', 'oculos', 'brinco', 'flor', 'miolo_flor', 'coque', 'tiara', 'gema'): return [('cabeca', u)]
    if p == 'sobr': return [('sobr', u)]
    if p in ('barba', 'anel'): q = queixo(v, False) * (.04 + .96 * rampa(z, 1.43, 1.55)); b = 1 - rampa(z, 1.415, 1.545); b = b if p == 'barba' else 0 * b + 1; return [('queixo', q * (1 - b)), ('barba', b), ('cabeca', (1 - q) * (1 - b))]      # o osso 'barba' (no queixo) deixa a parte comprida deitada no peito quando a cabeça baixa
    if p == 'capuz': c = rampa(z, 1.470, 1.610); return [('cabeca', c), ('peito', 1 - c)]
    if p == 'ombreira': b = .20 + .55 * rampa(z, 1.42, 1.30); return [('braco' + L, b), ('peito', 1 - b)]
    if p in ('manga', 'nu', 'barra', 'boca'): a = rampa(z, 1.180, 1.075); o = .55 * rampa(z, 1.350, 1.420); m = .8 * rampa(z, .935, .890); return [('peito', o), ('braco' + L, (1 - o) * (1 - a)), ('ante' + L, a * (1 - m)), ('mao' + L, a * m)]
    if p == 'cotovelo': return [('braco' + L, u * .5), ('ante' + L, u * .5)]
    if p == 'braca': return [('ante' + L, u)]
    if p == 'costas': return [('mao' + L, u)]
    if p == 'mao': a = rampa(z, .880, .915); return [('mao' + L, 1 - a), ('ante' + L, a)]
    if p in ('faldas', 'cinto', 'fivela', 'bolsa', 'moedas', 'fio_sobre'): return [('quadril', u)]
    if p in ('saia', 'avental', 'debrum'): s = np.clip((.82 - z) / .62, 0, 1); return [('quadril', 1 - s), ('saia', s)]
    if p == 'cabelao': c = rampa(z, 1.22, 1.56); return [('cabeca', c), ('peito', 1 - c)]      # cabelo comprido: a ponta fica nas costas
    if p == 'xale': b = .62 * rampa(np.abs(x), .125, .235) * rampa(z, 1.20, 1.30); e = (x > 0).astype(F); return [('peito', 1 - b), ('bracoE', b * e), ('bracoD', b * (1 - e))]
    if p == 'sobre': s = np.clip((.82 - z) / .62, 0, 1); return [('quadril', 1 - s), ('saia', s)]
    if p in ('capa', 'forro'): t = rampa(z, 1.36, 1.42); return [('capa', 1 - t), ('peito', t)]
    if p == 'pernas': R = []; [R.extend([('quadril', q * rampa(z, .80, .90)), ('perna' + n, q * (1 - rampa(z, .80, .90)) * rampa(z, .42, .52)), ('canela' + n, q * (1 - rampa(z, .80, .90)) * (1 - rampa(z, .42, .52)))]) for n, q in (('D', liso(.5 - x / .03)), ('E', 1 - liso(.5 - x / .03)))]; return R
    if p in ('bota', 'sola'): return [('canela' + L, u)]
    if p == 'greva': a = .5 * rampa(z, .440, .500); return [('canela' + L, 1 - a), ('perna' + L, a)]
    if p.startswith('naD'): return [('maoD', u)]      # o que vai preso na mão
    if p.startswith('naE'): return [('maoE', u)]
    if p.startswith('solta'): return [('solto', u)]
    if p.startswith('soltb'): return [('solto2', u)]
    q = rampa(z, .99, 1.12); return [('quadril', 1 - q), ('peito', q)]
def tabela(parte, v):
    """matriz pontos x ossos"""
    W = np.zeros((len(v), len(NOMES)), F)
    for n, w in pesos(parte, v): W[:, N_[n]] += w
    return W / np.maximum(W.sum(1, keepdims=True), 1e-6)


# ---------------------------------------------------------------- corpo de outro tamanho (o Doran é baixo e largo, criança é miúda...)
class Corpo:
    """as peças são feitas no corpo padrão e levadas, osso por osso, para os ossos de outro boneco do jogo.
    lista = os ossos dele [nome, pai, x, y, z] (medidas do jogo) · de = {osso padrão: (osso dele, (largura, fundura, altura))}"""
    def __init__(s, lista=None, de=None):
        s.padrao = lista is None; s.pesos = {}
        if s.padrao: s.g, s.nomes, s.pai, s.pos, s.col = _g, NOMES, PAI, POS, np.arange(len(NOMES)); return
        g = [list(q) for q in lista]; nn = [q[0] for q in g]; A = []; col = []
        for i, n in enumerate(NOMES):
            rosto = n in ('queixo', 'sobr', 'barba') or n[:-1] in ('olho', 'palp'); n2, k = de['cabeca' if rosto else n]; j = nn.index(n2); p0 = POS[N_['cabeca']] if rosto else POS[i]; q = g[j]; p1 = np.array((q[2], -q[4], q[3])); m = np.eye(4); m[:3, :3] = np.diag(k); m[:3, 3] = p1 - np.array(k) * p0; A.append(m)
            if rosto: p = m[:3, :3] @ POS[i] + m[:3, 3]; g.append([n, j, p[0], p[2], -p[1]]); col.append(len(g) - 1)
            else: col.append(j)
        # de um osso ao seguinte o membro estica na direção dele
        s.A = np.array(A); s.g = [tuple(q) for q in g]; s.nomes = [q[0] for q in g]; s.pai = [-1 if q[1] is None or q[1] < 0 else q[1] for q in g]; s.pos = np.array([(x, -z, y) for _, _, x, y, z in g]); s.col = np.array(col)
    def estica(s, osso, fim):
        """faz o osso terminar onde começa o seguinte (braço, antebraço, perna): inclina e estica a peça"""
        i, j = N_[osso], N_[fim]; a = POS[j] - POS[i]; k = np.diag(s.A[i])[:3]; p1 = s.pos[s.col[i]]; b = s.pos[s.col[j]] - p1; m = np.eye(3) * np.diag(k); m[:, 2] = (b - m[:, 0] * a[0] - m[:, 1] * a[1]) / a[2]; s.A[i][:3, :3] = m; s.A[i][:3, 3] = p1 - m @ POS[i]; return s
    def leva(s, parte, v, direto=False):
        """do corpo padrão para o dele; guarda quem segue quem"""
        W = tabela(parte, v)
        if not (s.padrao or direto): v = np.einsum('ikl,il->ik', np.einsum('ij,jkl->ikl', W, s.A[:, :3, :]), np.c_[v, np.ones(len(v))]).astype(F)
        if not s.padrao: X = np.zeros((len(v), len(s.nomes)), F); [X.__setitem__((slice(None), c), X[:, c] + W[:, i]) for i, c in enumerate(s.col)]; s.pesos[parte] = (v, X)
        return v
    def tabela(s, parte, v):
        if s.padrao: return tabela(parte, v)
        from scipy.spatial import cKDTree
        v0, W = s.pesos[parte]
        if len(v0) == len(v) and np.allclose(v0[:50], v[:50]): return W
        d, k = cKDTree(v0).query(v, 3); w = 1 / (d + 1e-5); w /= w.sum(1, keepdims=True); return np.einsum('ij,ijk->ik', w, W[k])
PADRAO = Corpo()


# ---------------------------------------------------------------- pose (a mesma conta do jogo)
def _R(e): a, b, c = e; cx, sx, cy, sy, cz, sz = math.cos(a), math.sin(a), math.cos(b), math.sin(b), math.cos(c), math.sin(c); return np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
def _entre(a, b):
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
G2B = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)      # jogo -> escultura
def matrizes(s, C=PADRAO):
    """s = pose do jogo ({'cabeca': [x, y, z], 'D': alvo, 'rD': giro, 'solto': {'p', 'r'}, 'queixo': ...}); devolve uma matriz 4x4 por osso (repouso -> pose)"""
    PAI = C.pai; N_ = {n: i for i, n in enumerate(C.nomes)}; P = np.array([(x, y, z) for _, _, x, y, z in C.g], float); R = [np.eye(3)] * len(P); T_ = [P[i] - (P[PAI[i]] if PAI[i] >= 0 else 0) for i in range(len(P))]
    for n, i in N_.items():
        if n in s and n not in ('solto', 'solto2', 'corpo'): R[i] = _R(s[n])
        if n in ('solto', 'solto2') and n in s: T_[i] = np.array(s[n]['p'], float) ; R[i] = _R(s[n]['r'])
        if n == 'corpo' and n in s: T_[i] = np.array(s[n], float)
    for l, L in ((-1, 'D'), (1, 'E')):
        if L not in s: continue
        S = np.array((l * .21, 1.385, 0)); u, f = np.array((l * .058, -.26, 0)), np.array((l * .024, -.24, .015)); l1, l2 = np.linalg.norm(u), np.linalg.norm(f); v = np.array(s[L], float) - S; d = min(np.linalg.norm(v), l1 + l2 - .004); v /= np.linalg.norm(v); a = (l1 * l1 - l2 * l2 + d * d) / (2 * d); h = math.sqrt(max(0, l1 * l1 - a * a)); po = np.array((l * .55, -.8, -.45)); q = po - v * (po @ v); q /= np.linalg.norm(q); c = v * a + q * h; w = v * d - c; A = _entre(u, c); B = _entre(f, A.T @ w); R[N_['braco' + L]], R[N_['ante' + L]] = A, B; R[N_['mao' + L]] = (A @ B).T @ _R(s.get('r' + L, (0, 0, 0)))
    M = []
    for i in range(len(P)): m = np.eye(4); m[:3, :3] = R[i]; m[:3, 3] = T_[i]; M.append(M[PAI[i]] @ m if PAI[i] >= 0 else m)
    S_ = []
    for i in range(len(P)): b = np.eye(4); b[:3, 3] = -P[i]; k = np.eye(4); k[:3, :3] = G2B; S_.append(k @ M[i] @ b @ np.linalg.inv(k))
    return np.array(S_)
def posa(parte, v, M, C=PADRAO): W = C.tabela(parte, v); h = np.c_[v, np.ones(len(v))]; K = np.einsum('ij,jkl->ikl', W, M[:, :3, :]); return np.einsum('ikl,il->ik', K, h).astype(F)
