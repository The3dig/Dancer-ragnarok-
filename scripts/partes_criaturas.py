"""De quem é cada ponto da escultura (braço grande, braço pequeno...), para o movimento por código não esticar um membro no outro (02/01/2027).
   Usado pelo scripts/criaturas.py: partes(nome, P, I) devolve (peso de 4 canais por ponto, triângulos) ou None.
   Canais: 0 braço (ou braço grande), 1 segundo braço, 2 livre, 3 livre. Triângulo que ligava um membro a outro (a escultura veio colada) sai."""
import numpy as np
from scipy.spatial import cKDTree

def liga(P, I):
    """pontos colados viram um só; devolve o número de cada ponto, os vizinhos e a ilha"""
    _, inv = np.unique(np.round(P * 2000).astype(int), axis=0, return_inverse=True); inv = inv.reshape(-1); n = inv.max() + 1; T = inv[I]
    viz = [set() for _ in range(n)]
    for a, b, c in T: viz[a].update((b, c)); viz[b].update((a, c)); viz[c].update((a, b))
    Q = np.zeros((n, 3)); Q[inv] = P; ilha = -np.ones(n, int); k = 0
    for i in range(n):
        if ilha[i] >= 0: continue
        pilha = [i]; ilha[i] = k
        while pilha:
            q = pilha.pop()
            for w in viz[q]:
                if ilha[w] < 0: ilha[w] = k; pilha.append(w)
        k += 1
    return inv, T, viz, Q, ilha

def enche(semente, pode, viz):
    """espalha a partir da semente só por onde pode"""
    dentro = np.zeros(len(viz), bool); pilha = [i for i in np.nonzero(semente & pode)[0]]; dentro[pilha] = True
    while pilha:
        q = pilha.pop()
        for w in viz[q]:
            if pode[w] and not dentro[w]: dentro[w] = True; pilha.append(w)
    return dentro

def suave(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def monta(P, I, regras):
    """regras(Q) devolve a lista [(canal, semente, pode, peso)] para o corpo principal; as outras ilhas (chapas, faixas) vão inteiras com quem está mais perto"""
    inv, T, viz, Q, ilha = liga(P, I); corpo = np.argmax(np.bincount(ilha)); eh = ilha == corpo; W = np.zeros((len(Q), 4)); dono = np.zeros(len(Q), int)
    for canal, semente, pode, peso in regras(Q):
        d = enche(semente & eh, pode & eh & (dono == 0), viz); W[d, canal] = peso[d]; dono[d] = canal + 1
    ids = np.nonzero(eh)[0]; arv = cKDTree(Q[ids])
    for k in np.unique(ilha):
        if k == corpo: continue
        q = np.nonzero(ilha == k)[0]; _, i = arv.query(Q[q], k=min(5, len(ids))); w = W[ids[i]].reshape(-1, 4).mean(0); w = np.where(w > .55, 1, np.where(w < .2, 0, w)); W[q] = w; dono[q] = np.argmax(w) + 1 if w.max() > .5 else 0
    t = dono[T]; misto = ((t == 1).any(1) & (t == 2).any(1)); w = W[T]; estica = (w.max(1) - w.min(1)).max(1) > .6
    return np.round(W[inv] * 255).astype('u1'), I[~(misto | estica)], int((misto | estica).sum())

def reipedra(Q):
    x, y, z = np.abs(Q[:, 0]), Q[:, 1], Q[:, 2]; mao_p = (x < 1.36) & (y < 1.78) & (z > -.02)
    return [(0, (x > 1.7) & (y < 1.9), (x > 1.02) & (y < 2.92) & ~mao_p & ~((x < 1.24) & (y < 2.3)), suave(2.92, 2.62, y)), (1, (z > 1.0) & (x < 1.3), (x > .62) & (y < 2.3) & (y > .9), suave(2.3, 2.02, y) * suave(.62, .80, x))]
def futuro(Q):
    x, y, z = np.abs(Q[:, 0]), Q[:, 1], Q[:, 2]; return [(0, (x > 1.15) & (y < 1.4), (x > .66) & (y < 2.5) & ~((x < .80) & (y < 1.12) & (z > .20)), suave(2.5, 2.12, y) * suave(.66, .80, x + .2 * (y < 1.3)))]
def porponto(P, I, f, parado, inteira=420):
    """quem já vem em pedaços soltos: f(Q) dá o peso de cada ponto; ilha pequena vai inteira (ou nada); parado(centro) diz as ilhas que nunca vão (capa, saia)"""
    inv, T, viz, Q, ilha = liga(P, I); W = np.zeros((len(Q), 4)); w = f(Q)
    for k in np.unique(ilha):
        q = np.nonzero(ilha == k)[0]; c = (Q[q].min(0) + Q[q].max(0)) / 2; t = Q[q].max(0) - Q[q].min(0)
        if parado(c, t, len(q)): continue
        W[q, 0] = w[q] if len(q) > inteira or t[0] > 1 else (1. if w[q].mean() > .5 else 0.)
    return np.round(W[inv] * 255).astype('u1'), I, 0
ABS = np.abs
PONTO = {
    'mvp_ossos': (lambda Q: suave(.50, .58, ABS(Q[:, 0])) * suave(2.72, 2.36, Q[:, 1]) * (Q[:, 1] > 1.2) * (Q[:, 2] > -.30), lambda c, t, n: c[2] < -.30 or (t[0] > .9 and c[1] < 1.6 and t[1] < 1.3)),
    'mvp_ausencia': (lambda Q: suave(.58, .70, ABS(Q[:, 0]) - .12 * (Q[:, 1] < 1.25)) * suave(2.42, 1.95, Q[:, 1]) * (Q[:, 1] > .58) * (Q[:, 2] > -.60), lambda c, t, n: t[0] > 1.2 and t[1] > 1.9 and n < 900 or t[0] > 1.2 and n < 500),
    'mvp_primeirorei': (lambda Q: suave(.55, .65, ABS(Q[:, 0])) * suave(2.86, 2.5, Q[:, 1]) * (Q[:, 1] > 1.15) * (Q[:, 2] > -.34), lambda c, t, n: c[2] < -.35 or (t[0] > .9 and c[1] < 1.6)),
}
REGRAS = {'mvp_reipedra': reipedra, 'mvp_futuro': futuro}
def partes(nome, P, I): return monta(P, I, REGRAS[nome]) if nome in REGRAS else porponto(P, I, *PONTO[nome]) if nome in PONTO else None
