#!/usr/bin/env python3
"""Do desenho grande ao botão: o mesmo fundo azul da noite, a mesma moldura de ouro e a peça no meio, com sombra e um clarão atrás.
   Os pequenos de dentro das janelas (ic_, inv_, st_, slot_, dg_, tj_) saem sem moldura, com a peça maior: aparecem com 18 a 40 px.
   python3 acaba.py /tmp/e grupo bag ...   (precisa de /tmp/e/moldura.png)   grava 3d/arte/ui/btn_<nome>.webp, ou em SAIDA=pasta"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
P, NOMES = sys.argv[1], sys.argv[2:]; S = os.environ.get('SAIDA') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '3d', 'arte', 'ui'); N = 512
AZUL = '#6aa4ff'      # o mesmo clarão atrás de todas: o fundo não muda de botão para botão
#        nome: (cor do clarão, tamanho da peça no quadro, desce)
JEITO = {'grupo': (AZUL, 0, 0), 'loja': (AZUL, .86, .01), 'mvp': (AZUL, .84, 0), 'pvp_escrito': ('#ff5038', .84, 0), 'mais2': ('#40e0d0', .84, 0), 'tarefas2': ('#80ff9a', .88, 0), 'agenda2': ('#c080ff', .90, 0), 'trocar_heroi': (AZUL, 0, 0), 'silencio': ('#8a5aff', 1.06, .10), 'mais': (AZUL, .76, 0), 'help': (AZUL, .78, 0), 'chat': (AZUL, .80, .01), 'bag': (AZUL, .82, 0), 'pvp': (AZUL, .85, 0), 'masmorras': (AZUL, .86, 0)}
USA = {'an_castelo': 'npc_castelo', 'an_caveira': 'npc_caveira', 'an_coroa': 'ic_coroa', 'an_espadas': 'npc_espadas', 'an_lanterna': 'ic_lanterna', 'an_lobo': 'ic_lobo', 'an_pergaminho': 'missoes2', 'an_sino': 'ic_sino', 'an_trofeu': 'recordes', 'an_verme': 'ic_verme', 'ic_espadas': 'pvp', 'ic_relogio': 'agenda', 'ic_moedas': 'shop', 'ic_livro': 'manual', 'ic_trofeu': 'recordes', 'ic_caveira': 'npc_caveira', 'ic_balanca': 'npc_balanca', 'ic_forja': 'npc_bigorna', 'ic_guilda': 'guild', 'ic_bestiario': 'best', 'ic_broto': 'npc_broto', 'ic_bilhete': 'missoes2', 'inv_tudo': 'bag', 'inv_cartas': 'npc_cartas', 'dg_arena': 'npc_espadas', 'dg_cartas': 'npc_cartas', 'dg_guerra': 'npc_castelo', 'dg_templo': 'npc_templo'}      # mesma escultura do botão ou da placa
# fundo de outra cor onde dois botões podiam se confundir no tamanho pequeno (o Rone, 31/12: "o do relógio não dá pra saber o que é")
FUNDOS = {'an_ampulheta': ('#1a0c04', '#a0601c'), 'an_bau': ('#04140c', '#1c7a4a'), 'an_castelo': ('#080c22', '#3560c0'), 'an_caveira': ('#12061e', '#6a28b0'), 'an_coroa': ('#1a0418', '#8a1c6a'), 'an_demonio': ('#1a0404', '#9a1c14'), 'an_espadas': ('#0c1018', '#4a5a78'), 'an_estrelas': ('#04061a', '#2038a0'), 'an_lanterna': ('#03140c', '#14704a'), 'an_lobo': ('#1a0a04', '#8a3a14'), 'an_pergaminho': ('#1a1004', '#8a6420'), 'an_sino': ('#140a04', '#7a4a18'), 'an_sol': ('#1a0804', '#b04a14'), 'an_trofeu': ('#0a0620', '#4a30b0'), 'an_vento': ('#04141a', '#2a7a98'), 'an_verme': ('#0c1204', '#5a7024'), 'pvp_escrito': ('#1a0306', '#a01420'), 'tarefas2': ('#03140a', '#1f7a3c'), 'agenda2': ('#0e0420', '#6a2ab8'), 'mais2': ('#031418', '#0f7078')}
PEQ = ('ic_', 'inv_', 'st_', 'slot_', 'dg_', 'tj_')
ARTE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '3d', 'arte')
def onde(n): return f"{ARTE}/formas/{n.split('_')[1]}/10_foto.webp" if n.startswith('evolucoes_') else f'{ARTE}/ui/silencio_retrato.webp' if n == 'silencio' else f'{P}/{USA.get(n, n)}.png'      # os heróis e o Primeiro Silêncio já existem: só ganham a moldura
def le(n): a = np.asarray(Image.open(onde(n)).convert('RGBA') if n.startswith('evolucoes_') or n == 'silencio' else Image.open(onde(n))).astype(np.float32); return a / (65535 if a.max() > 255 else 255)
def muda(a, n): p = np.dstack([a[..., :3] * a[..., 3:], a[..., 3]]); r = np.dstack([np.asarray(Image.fromarray(p[..., k]).resize(n, Image.LANCZOS)) for k in range(4)]); q = np.clip(r[..., 3:], 0, 1); return np.dstack([np.where(q > .003, r[..., :3] / np.maximum(q, 1e-4), 0), q])
def cor(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
Y, X = np.mgrid[0:N, 0:N].astype(np.float32) / (N - 1) * 2 - 1
def redondo(m, R): q = np.maximum(np.abs(np.stack([X, Y])) - (1 - m - R), 0); return np.clip((R - np.hypot(*q)) * N / 2, 0, 1) * (np.maximum(abs(X), abs(Y)) < 1 - m)
def fundo(c, npc=False, b0='#080c22', b1='#3560c0'):
    """azul da noite, mais claro no meio, com um clarão da cor da peça e a sombra da moldura"""
    r = np.hypot(X * .95, (Y + .05) * .95); k = np.clip(1 - r / 1.25, 0, 1)[..., None] ** 1.3; rs = np.random.RandomState(4); f = nd.zoom(rs.uniform(-1, 1, (7, 7)), N / 7, order=3)[:N, :N, None]; b = cor(b0) * (1 - k) + cor(b1) * k + .012 * f; g = np.exp(-(r / .62) ** 2)[..., None] * .26; b = b * (1 - g) + cor(c) * g; m = nd.gaussian_filter(np.clip((.89 - np.hypot(X, Y)) * N / 2, 0, 1) if npc else redondo(.075, .53), 14)[..., None]; return b * (.35 + .65 * m)
def pinta(b, a): return b * (1 - a[..., 3:]) + a[..., :3] * a[..., 3:]
def faz(n):
    peq = n.startswith(PEQ); c, t, desce = (AZUL, 1.0 if n.startswith('slot_') else .93, 0) if peq else JEITO.get(n, (AZUL, .92, .02) if n.startswith('evolucoes_') else (AZUL, {'npc_balanca': .80, 'npc_bigorna': .80, 'npc_coracao': .70}.get(n, .74) if n.startswith('npc_') else .84, 0)); a = le(n)
    if t:      # enquadra a peça no quadro
        ys, xs = np.nonzero(a[..., 3] > .05); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; e = t * N / max(a.shape[:2]); a = muda(a, (max(1, round(a.shape[1] * e)), max(1, round(a.shape[0] * e)))); q = np.zeros((N, N, 4), np.float32); y0, x0 = (N - a.shape[0]) // 2 + int(desce * N), (N - a.shape[1]) // 2; h = min(a.shape[0], N - max(y0, 0)); s0 = max(0, -x0); w = min(a.shape[1] - s0, N - max(x0, 0)); q[max(y0, 0):max(y0, 0) + h, max(x0, 0):max(x0, 0) + w] = a[:h, s0:s0 + w]; a = q
    else: a = muda(a, (N, N))
    g = (a[..., :3] @ np.array((.3, .59, .11), np.float32))[..., None]; a[..., :3] = np.clip(g + (a[..., :3] - g) * 1.18, 0, 1) ** .95; al = a[..., 3]
    b = fundo(c, n.startswith('npc_'), *FUNDOS.get(n, ()));
    h = nd.gaussian_filter(al, 26)[..., None] * .55; b = b * (1 - h) + np.clip(b + cor(c) * .55, 0, 1) * h; so = nd.shift(nd.gaussian_filter(al, 9), (9, 3))[..., None] * .75; b = b * (1 - so) + cor('#04050c') * so; fio = np.clip(nd.gaussian_filter(nd.grey_dilation(al, 7), 1.6), 0, 1)[..., None] * .8; b = b * (1 - fio) + cor('#06070f') * fio; b = pinta(b, a)
    if peq: return np.dstack([np.clip(b, 0, 1), redondo(.004, .30)])
    npc = n.startswith('npc_'); m = muda(le('roda' if npc else 'moldura'), (N, N)); so = nd.shift(nd.gaussian_filter(m[..., 3], 7), (8, 3))[..., None] * .55; b = b * (1 - so); b = pinta(b, m); fora = np.clip((.994 - np.hypot(X, Y)) * N / 2, 0, 1) if npc else redondo(.004, .60); r = np.dstack([np.clip(b, 0, 1), fora]); return r
def nitido(a, raio, f): w = nd.gaussian_filter(a[..., 3], raio) + 1e-4; b = np.dstack([nd.gaussian_filter(a[..., k] * a[..., 3], raio) / w for k in range(3)]); return np.dstack([np.clip(a[..., :3] + (a[..., :3] - b) * f, 0, 1), a[..., 3]])
for n in NOMES:
    r = faz(n); os.makedirs(S, exist_ok=True); Image.fromarray((r * 255 + .5).astype(np.uint8), 'RGBA').save(f'{P}/{n}_512.png'); z = nitido(muda(nitido(r, 5, .35), (128, 128)), .7, .45 if n.startswith(PEQ) else .30); f = f'{S}/../icones/{n}.webp' if n.startswith('an_') else f'{S}/{n}.webp' if n.startswith(PEQ) else f'{S}/../npc/{n[4:]}.webp' if n.startswith('npc_') else f"{S}/btn_{ {'trocar_heroi': 'heroi', 'pvp_escrito': 'pvp'}.get(n, n.rstrip('2') if n != 'missoes2' else n) }.webp"; os.makedirs(os.path.dirname(f), exist_ok=True); Image.fromarray((np.clip(z, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(f, quality=88, method=6); print(n, os.path.getsize(f))
