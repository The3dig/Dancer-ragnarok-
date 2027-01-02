"""As músicas do Reino Quebrado Online, compostas em 24/12 (pedido do Rone: "cada música sua cidade, cada masmorra a
sua, batalhas especiais novas músicas").

  python3 scripts/som/musicas.py                 todas → musica/<nome>.mp4 e 3d/som/musicas.js (pontos do laço)
  python3 scripts/som/musicas.py c_solmira ...   só essas
  python3 scripts/som/musicas.py confere [nome]  procura nota que briga com o acorde (choque de meio tom parado)

O fio em comum é o TEMA DOS IRMÃOS (1-2-3-5 | 4-3-2 | 1-2-3-6 | 5): três notas que sobem juntas e uma que falta.
Em Solmira é valsa, na Cidadela é marcha, no Refúgio é a canção de ninar da Lyra e contra o Kravenox é fúria.
c_ = cidade, m_ = masmorra, b_ = batalha.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from orquestra import *

LISTA = {}


def musica(nome, titulo, onde, volume=-16.5, **k):
    def d(f): LISTA[nome] = (f, titulo, onde, volume, k); return f
    return d


# ------------------------------------------------------------------ jeitos de tocar um acorde
def tons(c, lo, hi): cl = acorde(c)[2]; return [m for m in range(lo, hi + 1) if m % 12 in cl]


def arp(M, inst, ini, prog, cada, desenho, lo, hi, v=.55, vol=1., eco=.3, cel=.5, dur=None, **k):
    """arpejo: desenho = índices das notas do acorde de baixo para cima; None = pausa"""
    with M.como('movimento'):
        for i, c in enumerate(prog):
            T = tons(c, lo, hi); b = ini + i * cada; j = 0
            while j * cel < cada - 1e-6:
                q = desenho[j % len(desenho)]
                if q is not None: M.n(inst, b + j * cel, dur or cel, T[min(q, len(T) - 1)], v * (1.12 if j % 4 == 0 else .92), vol, eco, **k)
                j += 1


def colcha(M, inst, ini, prog, cada, lo, hi, n=4, v=.5, vol=1., eco=.35, **k):
    """acordes seguros, cada voz andando o mínimo; nota repetida continua soando"""
    with M.como('harmonia'):
        V = vozes(prog, lo, hi, n)
        for q in range(n):
            i = 0
            while i < len(prog):
                j = i + 1
                while j < len(prog) and V[j][q] == V[i][q] and j - i < 3: j += 1
                M.n(inst, ini + i * cada, (j - i) * cada, V[i][q], v, vol, eco, 0.012, **k); i = j


def baixos(M, inst, ini, prog, cada, passos, oit=2, v=.7, vol=1., eco=.15, **k):
    """passos = [(tempo, duração, intervalo)]: 0 fundamental, 7 quinta, 12 oitava"""
    with M.como('baixo'):
        for i, c in enumerate(prog):
            r = baixo(c, oit); r = r - 12 if r > 12 * (oit + 1) + 9 else r
            cl = acorde(c)[2]
            for t, d, q in passos:
                if q % 12: q = min((x for x in range(q - 4, q + 5) if (r + x) % 12 in cl), key=lambda x: abs(x - q))   # a 'quinta' é a nota do acorde mais perto (acorde invertido)
                M.n(inst, ini + i * cada + t, d, r + q, v * (1.1 if t == 0 else .92), vol, eco, **k)


def bordao(M, ini, prog, cada, raiz, v=.55, vol=.75, eco=.25, brilho=520, inst=None, tenso=False):
    """nota grave que fica, mas sai do caminho quando o acorde briga com ela (tenso=True deixa brigar)"""
    with M.como('fundo'):
        r = midi(raiz)
        for i, c in enumerate(prog):
            cl = acorde(c)[2]; f = r if tenso or not any((r - q) % 12 in (1, 11) for q in cl) else baixo(c, r // 12 - 1); f = f - 12 if f > r + 7 else f; L = [f, f + 12] + ([f + 7] if (f + 7) % 12 in cl else [])
            for m in L: M.n(inst or pad, ini + i * cada, cada, m, v, vol, eco, 0, **({} if inst else {'brilho': brilho}))


def repete(lista, n): return list(lista) * n


# ===================================================================== CIDADES
@musica('c_solmira', 'Manhã em Solmira', 'Vila de Solmira')
def _():
    M = Mesa(116, 56 * 3, 'praca', 1); A = ['G', 'D/F#', 'Em', 'Bm', 'C', 'G/B', 'Am', 'D']; A2 = ['G', 'D/F#', 'Em', 'Bm', 'C', 'G/B', 'D7', 'G']; B = ['Em', 'Bm', 'C', 'G', 'Am', 'Em', 'F', 'D', 'Em', 'Bm', 'C', 'G/B', 'Am', 'C', 'D', 'D7']
    a1 = 'G4:1 B4:1 D5:1 C5:1.5 B4:.5 A4:1 G4:1 B4:1 E5:1 D5:3 E5:1 D5:.5 C5:.5 E5:1 D5:1 B4:.5 A4:.5 G4:1 A4:1 B4:.5 C5:.5 E5:1 D5:2 r:1'; a2 = 'G4:1 B4:1 D5:1 C5:1.5 B4:.5 A4:1 G4:1 B4:1 E5:1 F#5:1! D5:2 E5:1 D5:.5 C5:.5 G5:1! D5:1 B4:.5 A4:.5 G4:1 F#4:1 A4:.5 C5:.5 B4:.5 A4:.5 G4:3'
    b = 'E5:1.5 F#5:.5 G5:1 F#5:1 D5:2 E5:1 C5:1 G4:1 B4:3 C5:1.5 D5:.5 E5:1 D5:.5 C5:.5 B4:2 A4:1 C5:1 F5:1! E5:1 D5:2 G5:1.5! F#5:.5 E5:1 D5:1 F#5:2 E5:1 D5:.5 C5:.5 E5:1 D5:1 B4:1 G4:1 C5:1 B4:.5 A4:.5 C5:1 E5:1.5 D5:.5 C5:1 D5:3 r:1 D5:.5 E5:.5 F#5:1'
    P = A + A2 + B + A + A2; I = ['G', 'C', 'Am', 'D7', 'G', 'C', 'Am', 'D7']; tot = I + P
    arp(M, alaude, 0, tot, 3, [0, 2, 3, 2, 4, 2], 43, 71, .55, .8, .22); baixos(M, pizz, 24, P, 3, [(0, 1, 0), (2, .8, 7)], 2, .7, .8); M.ritmo(24, 168, .5, {'pandeiro': 'o.x.x.', 'doum': 'X.....' + 'x...o.'}, .5); M.ritmo(24 + 48, 24 + 96, .5, {'choca': 'oxoxox'}, .7)
    M.canta('flauta', 24, a1, .72, .4, -.2); M.canta('flauta', 48, a2, .72, .4, -.2); M.canta('violino', 72, b, .62, .38, .25); arp(M, harpa, 72, B, 3, [0, 1, 2, 3, 2, 1], 55, 84, .45, .7, .4)
    colcha(M, cordas, 72, B, 3, 50, 71, 4, .34, .5); colcha(M, cordas, 120, A + A2, 3, 50, 72, 4, .42, .55); M.canta('flauta', 120, a1, .66, .4, -.25); M.canta('violino', 120, a1, .5, .4, .3, -1); M.canta('flauta', 144, a2, .7, .4, -.25); M.canta('violino', 144, a2, .55, .4, .3); arp(M, harpa, 120, A + A2, 3, [0, 2, 4, 5, 4, 2], 52, 86, .5, .7, .4)
    for q in (0, 72, 120): M.n(celesta, q, 1, ['G5', 'D6'], .4, .5)
    return M


@musica('c_kharum', 'As Tendas de Kharum', 'Oásis de Kharum')
def _():
    M = Mesa(98, 44 * 4, 'camara', 2); riff = 'D3:.5! D3:.5 Eb3:.5 F#3:.5 G3:.5 F#3:.5 Eb3:1 D3:.5! C3:.5 D3:.5 Eb3:.5 F#3:.5 Eb3:.5 D3:1 '; riff2 = 'G3:.5! G3:.5 A3:.5 Bb3:.5 A3:.5 G3:.5 F#3:1 G3:.5! F#3:.5 Eb3:.5 F#3:.5 Eb3:.5 C3:.5 D3:1 '
    A = 'A4:2 Bb4:.5 A4:.5 G4:1 F#4:1.5 G4:.5 A4:2 Bb4:1 C5:.5 Bb4:.5 A4:1 G4:1 F#4:3 r:1 D4:1 F#4:1 G4:1 A4:1 Bb4:1.5 A4:.5 G4:1 F#4:1 G4:.75 F#4:.25 Eb4:1 F#4:1 Eb4:1 D4:3 r:1'
    B = 'D5:1.5! C5:.5 Bb4:1 A4:1 Bb4:1 A4:.5 G4:.5 A4:2 G4:1 A4:.5 Bb4:.5 C5:1 Bb4:1 A4:3 r:1 G4:1.5 F#4:.5 G4:1 Bb4:1 A4:1 G4:.5 F#4:.5 G4:2 F#4:1 G4:.5 F#4:.5 Eb4:1 C4:1 D4:3 r:1'
    HB = ['Gm', 'D', 'Cm', 'D', 'Gm', 'D', 'Cm', 'D']
    for i in range(22): M.dedilha(oud, i * 8, riff2 if i in (13, 15) else riff, .8, .22)
    bordao(M, 0, ['D5'] * 12 + ['D5', 'D5', 'Gm', 'D', 'D5', 'Gm', 'Cm', 'D'] + HB + ['D5', 'D5', 'Gm', 'D', 'D5', 'Gm', 'Cm', 'D'] + ['D5'] * 8, 4, 'D2', .5, .7, .2, 700)
    mq = {'doum': 'X...x..........o', 'tek': '..x...x...x.x...'}; M.ritmo(16, 144, .25, {'doum': 'X.......x.......', 'tek': '..x...x.....x...', 'ka': '.o.o.o...o.o..oo'}, .72); M.ritmo(144, 160, .25, {'doum': 'X..x..x.X..x.xx.', 'tek': '.xo.xo.x.xo.x..x', 'ka': 'o.o.oo.oo.oo.o.o', 'taiko': 'X...............'}, .85); M.ritmo(160, 176, .25, {'doum': 'X.......x.......', 'tek': '..x...x.....x...'}, .5); M.ritmo(48, 144, .5, {'pandeiro': 'o.x.o.xo'}, .5)
    M.canta('ney', 16, A, .8, .5, -.15); M.canta('ney', 48, A, .8, .5, -.15); colcha(M, cordas, 48, ['D5', 'D5', 'Gm', 'D', 'D5', 'Gm', 'Cm', 'D'], 4, 50, 69, 3, .34, .5); M.canta('violino', 80, B, .6, .35, .25); M.canta('cello', 80, B, .55, .35, -.25, -1); colcha(M, cordas, 80, HB, 4, 48, 67, 3, .4, .5); M.dedilha(salterio, 80, B, .35, .3)
    M.canta('ney', 112, A, .75, .5, -.2); M.dedilha(salterio, 112, A, .34, .35, 1); colcha(M, cordas, 112, ['D5', 'D5', 'Gm', 'D', 'D5', 'Gm', 'Cm', 'D'], 4, 50, 69, 3, .4, .5); M.canta('ney', 162, 'A4:3 G4:.5 F#4:.5 Eb4:2 F#4:1 D4:5', .6, .7, -.15)
    return M


@musica('c_cidadela', 'A Marcha da Cidadela', 'Cidadela do Cisma')
def _():
    M = Mesa(84, 36 * 4, 'catedral', 3); P1 = ['Cm', 'Bb', 'Ab', 'G']; P2 = ['Eb', 'Fm', 'G', 'Cm']; t1 = 'C4:1.5 D4:.5 Eb4:1 G4:1 F4:1.5 Eb4:.5 D4:2 C4:1.5 D4:.5 Eb4:1 Ab4:1! G4:3 r:1 '; t2 = 'Bb4:1.5! Ab4:.5 G4:1 Eb4:1 Ab4:1.5 G4:.5 F4:1 C4:1 B3:1 D4:.5 F4:.5 Eb4:1 D4:1 C4:3 r:1'
    ost = {0: [(0, .5, 0), (.5, .5, 0), (1, .5, 12), (1.5, .5, 0), (2, .5, 7), (2.5, .5, 0), (3, .5, 12), (3.5, .5, 7)]}[0]; T = P1 + P2; C = ['Ab', 'Eb/G', 'Fm', 'Cm', 'Ab', 'Bb', 'G', 'G']
    baixos(M, stacc, 0, ['Cm'] * 4 + T + T + C + T + ['Cm'] * 0 + P1[:0], 4, ost, 2, .55, .75); M.ritmo(0, 144, 1, {'timpano': 'X...' + 'X..x'}, .8, .4); M.ritmo(16, 144, .25, {'caixa': 'x..oo.x.x..oo.oo', 'rufo': '..............oo'}, .5, .35); M.ritmo(48, 144, 4, {'taikao': 'X'}, .75, .4)
    M.canta('trompa', 16, t1 + t2, .8, .5, -.2); colcha(M, coro, 16, T, 4, 48, 67, 4, .5, .55, vog='o'); M.canta('trompa', 48, t1 + t2, .75, .5, -.25); M.canta('trompa', 48, t1 + t2, .6, .5, .25, -1); colcha(M, cordas, 48, T, 4, 55, 76, 4, .5, .6); colcha(M, coro, 48, T, 4, 48, 67, 4, .55, .55, vog='o')
    M.canta('cello', 80, 'C4:2 Eb4:1 Ab4:1 G4:3 F4:.5 Eb4:.5 Ab4:1.5! G4:.5 F4:1 Ab4:1 G4:4 Ab4:1 C5:1 Bb4:1 Ab4:1 D5:1.5! C5:.5 Bb4:2 B4:2 D5:1 F5:1 G4:4', .75, .5, .1); arp(M, harpa, 80, C, 4, [0, 1, 2, 3, 4, 3, 2, 1], 44, 77, .5, .7, .45); colcha(M, cordas, 80, C, 4, 50, 70, 4, .32, .55); M.n(coro, 104, 8, ['G3', 'B3', 'D4', 'G4'], .55, .6, vog='a'); M.b('sobe', 108.4, .9)
    M.canta('trompa', 112, t1 + t2, .8, .5, -.2); M.dedilha(metais, 112, t1 + t2, .5, .45, 0, .8); colcha(M, metais, 112, T, 4, 43, 60, 3, .62, .5, corpo='trombone'); colcha(M, coro, 112, T, 4, 55, 77, 4, .7, .6, vog='a'); colcha(M, cordas, 112, T, 4, 60, 81, 4, .6, .55); M.b('prato', 112, .9); M.b('gongo', 112, .7); M.b('prato', 128, .7)
    for i in range(0, 144, 16): M.n(tubular, i, 2, 'C4', .5, .5, .6)
    return M


@musica('c_acampamento', 'Os que Ficaram', 'Acampamento de Valdora', -17, tambor=-19)
def _():
    M = Mesa(68, 26 * 4, 'salao', 4); A = ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E']; B = ['F', 'G', 'Em', 'Am', 'F', 'C', 'Dm', 'E']; P = ['Am', 'Am'] + A + B + A
    arp(M, piano, 0, P, 4, [0, 2, 4, 5, 6, 5, 4, 2], 40, 76, .42, .85, .4); baixos(M, cordas, 8, P[2:], 4, [(0, 4, 0)], 2, .42, .5, .3, corpo='baixo', n=4)
    a = 'A3:1.5 B3:.5 C4:1 E4:1 D4:1.5 C4:.5 A3:2 G3:1 C4:1 E4:1.5 D4:.5 B3:3 r:1 C4:1.5 D4:.5 E4:1 A4:1! G4:1.5 F4:.5 C4:1 F4:1 D4:1 F4:1 E4:1 D4:1 E4:3 r:1'; b = 'A4:1.5 G4:.5 F4:1 C5:1 B4:1.5 A4:.5 G4:2 G4:1 B4:1 E5:1.5! D5:.5 C5:3 r:1 A4:1 C5:1 F5:1.5! E5:.5 E5:1 D5:.5 C5:.5 G4:2 F4:1 A4:1 D5:1 C5:1 B4:2 G#4:2'
    M.canta('cello', 8, a, .85, .42, .05); colcha(M, cordas, 24, A[4:], 4, 52, 69, 3, .26, .5); M.canta('violino', 40, b, .62, .45, .22); M.canta('cello', 40, 'F3:4 G3:4 E3:4 A3:2 G3:2 F3:4 E3:2 C3:2 D3:4 E3:4', .55, .4, -.2); colcha(M, cordas, 40, B, 4, 52, 70, 4, .34, .6)
    M.canta('cello', 72, a, .7, .42, -.15); M.canta('violino', 72, 'E4:4 F4:3 E4:1 E4:2 G4:2 D4:3 r:1 A4:2 C5:2 C5:2 A4:2 A4:2 F4:2 G#4:3 r:1', .5, .5, .25); colcha(M, coro, 72, A, 4, 55, 72, 4, .34, .5, vog='u'); colcha(M, cordas, 72, A, 4, 50, 70, 4, .34, .5)
    for i in range(24, 104, 16): M.b('taikao', i, .45, .6, .9); M.b('taiko', i + 1.5, .3, .5, .9)
    return M


@musica('c_clareira', 'A Fita na Árvore', 'Clareira de Lira', -17)
def _():
    M = Mesa(90, 36 * 4, 'salao', 5); A = ['E', 'F#/E', 'C#m7', 'Amaj7', 'E', 'F#/E', 'A', 'B']; B = ['Amaj7', 'B', 'G#m', 'C#m', 'F#m7', 'B', 'E', 'E']; P = ['E', 'F#/E', 'E', 'F#/E'] + A + B + A + B
    arp(M, harpa, 0, P, 4, [0, 2, 3, 5, 4, 5, 3, 2], 45, 81, .5, .9, .42); arp(M, celesta, 16, P[4:], 4, [5, None, None, 3, None, 4, None, None], 64, 92, .4, .6, .5); baixos(M, pizz, 16, P[4:], 4, [(0, 2, 0), (2.5, 1, 7)], 2, .5, .6)
    a = 'B4:1.5 C#5:.5 E5:1 G#5:1 F#5:2 A#4:1 C#5:1 E5:1.5 D#5:.5 B4:1 G#4:1 A4:1 B4:.5 C#5:.5 E5:2 G#5:1.5! F#5:.5 E5:1 B4:1 C#5:2 A#4:1 F#4:1 A4:1 C#5:1 E5:1 A5:1! F#5:3 r:1'; b = 'E5:1 C#5:1 A4:1 G#4:1 F#4:1 B4:1 D#5:1.5 F#5:.5 D#5:2 B4:1 G#4:1 E5:1.5 D#5:.5 C#5:2 A4:1 C#5:1 E5:1 A5:1! F#5:1.5 E5:.5 D#5:1 F#5:1 E5:1 G#4:.5 B4:.5 E5:1 F#5:1 G#5:3 r:1'
    M.canta('flauta', 16, a, .75, .5, -.15); colcha(M, coro, 48, B, 4, 57, 76, 4, .3, .5, vog='u'); M.canta('oboe', 48, b, .5, .45, .2); colcha(M, cordas, 48, B, 4, 52, 71, 4, .3, .5)
    M.canta('flauta', 80, a, .7, .5, -.2); M.canta('voz', 80, a, .32, .6, .15); colcha(M, cordas, 80, A, 4, 52, 73, 4, .36, .55); M.canta('flauta', 112, b, .62, .5, -.2); M.canta('violino', 112, b, .42, .45, .25); colcha(M, coro, 112, B, 4, 57, 76, 4, .36, .5, vog='u'); colcha(M, cordas, 112, B, 4, 52, 73, 4, .38, .5)
    for i in range(2, 36): M.n(vidro, i * 4, 3.4, tons(P[i], 79, 92)[:2], .36, .5, .6)
    return M


@musica('c_praia', 'Rede na Areia', 'Praia de Cômodo')
def _():
    M = Mesa(118, 52 * 4, 'camara', 6); A = ['C', 'G/B', 'Am', 'F', 'C', 'G', 'F', 'G']; A2 = A[:6] + ['F', 'C']; B = ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C', 'C7']; P = A[:4] + A + A2 + B + B + A + A2
    for i, c in enumerate(P):
        T = tons(c, 55, 76)[:4]
        for t, d, v in ((0, .5, .7), (1, .5, .5), (1.5, .4, .62), (2.5, .4, .62), (3, .5, .5), (3.5, .3, .42)):
            for j, m in enumerate(T if t % 1 == 0 else T[::-1]): M.n(alaude, i * 4 + t + j * .022, d, m, v * .62, .5, .18, .003)
    baixos(M, marimba, 16, P[4:], 4, [(0, 1, 12), (1.5, .5, 12), (2, 1, 19), (3, .5, 24)], 2, .62, .75); baixos(M, pizz, 16, P[4:], 4, [(0, 1.5, 0), (2, 1.5, 7)], 2, .75, .8); M.ritmo(16, 208, .5, {'choca': 'oxoxoxox', 'palma': '..x...x.' + '..x...xo', 'doum': 'X..x.x..'}, .55)
    a = 'E5:1 G5:.5 E5:.5 D5:1 C5:1 D5:1.5 B4:.5 G4:2 C5:1 E5:.5 C5:.5 B4:1 A4:1 C5:1 A4:.5 C5:.5 F5:2! E5:1 G5:.5 E5:.5 D5:1 C5:1 D5:1 G5:.5 D5:.5 B4:1 G4:1 A4:1 C5:.5 F5:.5 E5:1 D5:.5 C5:.5 D5:3 r:1'; a2 = a.rsplit(' ', 7)[0]; a2 = 'E5:1 G5:.5 E5:.5 D5:1 C5:1 D5:1.5 B4:.5 G4:2 C5:1 E5:.5 C5:.5 B4:1 A4:1 C5:1 A4:.5 C5:.5 F5:2! E5:1 G5:.5 E5:.5 D5:1 C5:1 D5:1 G5:.5 D5:.5 B4:1 G4:1 A4:1 C5:.5 A4:.5 F5:.5 E5:.5 D5:.5 B4:.5 C5:3 r:1'
    b = 'A4:1 C5:1 F5:1.5 E5:.5 D5:1 B4:.5 D5:.5 G5:2! G5:1 E5:.5 G5:.5 B5:1 G5:1 A5:1.5 G5:.5 E5:2 F5:1 D5:.5 F5:.5 A5:1! F5:1 G5:1 F5:.5 D5:.5 B4:1 D5:1 E5:1.5 D5:.5 C5:1 E5:1 G5:2 E5:1 C5:1'
    M.canta('gaita', 16, a, .5, .3, -.25); M.canta('gaita', 48, a2, .5, .3, -.25); M.canta('sopro', 80, b, .62, .4, .2); M.canta('sopro', 112, b, .55, .4, .2); M.canta('gaita', 112, b, .36, .3, -.3, -1); arp(M, marimba, 80, B + B, 4, [2, 3, 4, 3, 5, 4, 3, None], 60, 88, .5, .5, .3); colcha(M, cordas, 112, B, 4, 52, 72, 4, .3, .45)
    M.canta('gaita', 144, a, .5, .3, -.25); M.canta('sopro', 144, a, .4, .4, .25); M.canta('gaita', 176, a2, .5, .3, -.25); M.canta('sopro', 176, a2, .42, .4, .25); arp(M, marimba, 144, A + A2, 4, [2, 4, 3, 4, 5, 4, 3, 4], 60, 86, .46, .5, .3); colcha(M, cordas, 144, A + A2, 4, 52, 72, 4, .3, .45)
    return M


@musica('c_vigilia', 'Enquanto o Sino Tocar', 'Vigília do Vale', -17)
def _():
    M = Mesa(86, 48 * 3, 'catedral', 7); A = ['Dm', 'F', 'Am', 'G', 'Dm', 'F', 'C', 'Dm']; B = ['Am', 'Dm', 'G', 'Am', 'G', 'C', 'Am', 'Dm']; P = A + A + B + A + B + A
    bordao(M, 0, P, 3, 'D2', .55, .75, .3, 600)
    for i in range(0, 144, 24): M.n(sino, i, 4, 'D3', .8, .8, .55)
    a = 'D4:2 E4:1 F4:2 G4:1 A4:2 C5:1 B4:3 A4:2 G4:1 F4:1 A4:1 C5:1 G4:2 E4:1 D4:2 r:1'; b = 'A4:1.5 B4:.5 C5:1 D5:2 A4:1 B4:1 A4:1 G4:1 A4:2 r:1 G4:1.5 A4:.5 B4:1 C5:1 G4:1 E4:1 A4:1 E4:1 C4:1 D4:2 r:1'
    arp(M, harpa, 0, P, 3, [0, 2, 3, 4, 3, 2], 38, 72, .45, .75, .45); M.canta('gaita', 24, a, .46, .45, -.15); M.canta('clarineta', 48, b, .6, .5, .2); colcha(M, cordas, 48, B, 3, 50, 69, 4, .26, .5)
    M.canta('gaita', 72, a, .42, .45, -.2); M.canta('cello', 72, a, .55, .45, .15, -1); colcha(M, coro, 72, A, 3, 45, 65, 4, .42, .6, vog='m'); M.canta('clarineta', 96, b, .55, .5, .2); M.canta('violino', 96, b, .4, .5, -.25, 1); colcha(M, coro, 96, B, 3, 45, 65, 4, .45, .6, vog='o'); M.canta('gaita', 120, a, .4, .5, -.15); colcha(M, coro, 120, A, 3, 45, 65, 4, .38, .6, vog='m')
    M.ritmo(48, 144, 1, {'taiko': 'o.....', 'doum': 'x..o..'}, .55, .4)
    return M


@musica('c_refugio', 'Canção de Ninar da Lyra', 'Refúgio Suspenso', -17.5)
def _():
    M = Mesa(78, 42 * 3, 'vazio', 8); A = ['Bm', 'D', 'G', 'F#', 'Bm', 'G', 'Em', 'Bm']; B = ['D', 'A/C#', 'G', 'D/F#', 'Em', 'G', 'A', 'F#']; a = 'B4:1.5 C#5:.5 D5:1 F#5:2 E5:1 D5:1 C#5:1 B4:1 C#5:2 r:1 B4:1.5 C#5:.5 D5:1 G5:2! F#5:1 E5:1 D5:1 C#5:1 B4:2 r:1'; b = 'D5:2 E5:1 E5:2 A5:1! G5:1 F#5:1 E5:1 F#5:2 r:1 E5:2 F#5:1 G5:1 B5:1! A5:1 E5:1 C#5:1 A4:1 C#5:2 r:1'
    P = ['Bm', 'Bm'] + A + A + B + A + A; M.dedilha(caixinha, 6, a, .95, .5, 0, .62); arp(M, caixinha, 0, P[:18], 3, [0, None, 1, None, 2, None], 59, 76, .32, .5, .5)
    for i, c in enumerate(P):
        M.n(vidro, i * 3, 2.6, tons(c, 66, 80)[:3], .38, .55, .5)
    M.dedilha(caixinha, 30, a, .9, .5, 0, .62); M.canta('voz', 30, a, .42, .7, .1); colcha(M, cordas, 30, A, 3, 47, 66, 4, .24, .5); M.canta('voz', 54, b, .5, .7, .1); arp(M, harpa, 54, B, 3, [0, 2, 4, 5, 4, 2], 50, 86, .42, .7, .5); colcha(M, cordas, 54, B, 3, 47, 69, 4, .32, .55); colcha(M, coro, 54, B, 3, 59, 78, 4, .26, .45, vog='u')
    M.canta('violino', 78, a, .5, .55, -.2); M.dedilha(celesta, 78, a, .6, .5, 1, .5); arp(M, harpa, 78, A, 3, [0, 2, 4, 5, 4, 2], 47, 83, .42, .65, .5); colcha(M, cordas, 78, A, 3, 47, 69, 4, .32, .55); M.dedilha(caixinha, 102, a, .9, .6, 0, .55); colcha(M, coro, 102, A, 3, 54, 74, 3, .22, .4, vog='m')
    for i in range(0, 126, 21): M.n(grave, i, 9, 'B1', .5, .55, .1)
    return M


@musica('c_margem', 'O que a Água Guarda', 'Margem das Memórias', -17)
def _():
    M = Mesa(66, 28 * 4, 'caverna', 9); A = ['Bbmaj7', 'C/Bb', 'Bbmaj7', 'C/Bb', 'Gm9', 'Am7', 'Dm', 'C']; B = ['Bbmaj7', 'F/A', 'Gm7', 'Dm', 'Bbmaj7', 'C', 'Dm', 'Dm']; P = ['Bbmaj7', 'C/Bb', 'Bbmaj7', 'C/Bb'] + A + B + A
    arp(M, piano, 0, P, 4, [0, 2, 3, 5, 6, 5, 4, 3, 5, 4, 3, 2, 4, 3, 2, 1], 46, 82, .36, .85, .5, .25, .9); a = 'D5:2 F5:1 A5:1 G5:2.5 E5:.5 C5:1 D5:1.5 C5:.5 A4:1 F4:1 E4:2 G4:2 Bb4:1 D5:1 F5:1.5 A5:.5! G5:1.5 E5:.5 C5:2 D5:1 F5:1 E5:1 D5:1 E5:3 r:1'; b = 'F5:1.5 E5:.5 D5:1 A5:1! C5:3 A4:1 Bb4:1 D5:1 F5:1.5 G5:.5 A5:3 F5:1 D5:1 F5:1 Bb5:1.5! A5:.5 G5:1.5 E5:.5 C5:2 F5:1 E5:1 D5:1 A4:1 D5:3 r:1'
    M.dedilha(vibrafone, 16, a, .7, .5, 0, .6); M.canta('clarineta', 16, a, .34, .5, .2, -1); M.canta('cello', 48, b, .75, .5, -.1, -1); colcha(M, cordas, 48, B, 4, 53, 72, 4, .3, .55); M.dedilha(vibrafone, 48, b, .36, .5, 0, .45); M.canta('voz', 80, a, .4, .65, .1); M.dedilha(vibrafone, 80, a, .5, .5, 0, .5); colcha(M, cordas, 80, A, 4, 53, 74, 4, .34, .55); colcha(M, coro, 80, A, 4, 58, 77, 4, .24, .4, vog='u')
    baixos(M, cordas, 16, P[4:], 4, [(0, 4, 0)], 2, .36, .5, .3, corpo='baixo', n=4)
    for i in range(46): M.b('gota', R.uniform(0, 112), R.uniform(.25, .8), .6, .9)
    return M


# =====================================================================
def confere(nomes):
    """choques de meio tom entre notas longas que soam juntas (fora de passagem)"""
    for nome in nomes:
        import orquestra; orquestra.MUDO = True; M = LISTA[nome][0](); L = sorted(M.diario); ruim = {}
        for i, (b, d, m, v, q) in enumerate(L):
            for b2, d2, m2, v2, q2 in L[i + 1:]:
                if b2 >= b + d - .3: break
                junto = min(b + d, b2 + d2) - b2
                if junto >= .9 and (abs(m - m2) % 12 in (1, 11)) and min(v, v2) > .12 and abs(m - m2) < 26: ruim[(int(b2 // 4), m % 12, m2 % 12, q, q2)] = ruim.get((int(b2 // 4), m % 12, m2 % 12, q, q2), 0) + junto
        fim = max(b + d for b, d, *_ in L); print(f'{nome}: {len(L)} notas, {M.T:.0f} s, {M.tempos} tempos' + (f' PASSA DO FIM ({fim})' if fim > M.tempos + .1 else '') + ('' if not ruim else '  choques: ' + '; '.join(f'c{k[0]} {"C.D.EF.G.A.B"[k[1]] if "C.D.EF.G.A.B"[k[1]] != "." else str(k[1])}x{"C.D.EF.G.A.B"[k[2]] if "C.D.EF.G.A.B"[k[2]] != "." else str(k[2])} {k[3]}/{k[4]} {q:.1f}t' for k, q in sorted(ruim.items(), key=lambda q: -q[1])[:7])))


def raiox(nome):
    """quanto cada instrumento soa em cada trecho (dB em relação ao todo): a melodia (♪) tem que ficar por cima"""
    import orquestra; orquestra.RAIO = True; M = LISTA[nome][0](); orquestra.RAIO = False; z = M.pronto(-16, **LISTA[nome][4]); K = signal.butter(2, 150, 'high', fs=SR, output='sos'); n = 10; m = M.N // n; E = {q: np.array([(signal.sosfilt(K, y[:M.N])[i * m:(i + 1) * m] ** 2).mean() for i in range(n)]) * 10 ** (M.ganhos[q[0]] / 10) for q, y in M.pistas.items()}; tot = sum(E.values()) + 1e-12
    print(f'{nome}: trecho a trecho, dB do todo'); print('  volume            ' + ' '.join(f'{10 * np.log10(q):5.0f}' for q in tot / tot.max()))
    for q, e in sorted(E.items(), key=lambda w: -w[1].sum()): print(f'  {q[0][:6]:7s}{q[1]:10s} ' + ' '.join(f'{10 * np.log10(a / b):5.0f}' if a > b * 1e-4 else '    .' for a, b in zip(e, tot)))
    print('  ganhos    ' + '  '.join(f'{g} {q:+.0f}' for g, q in M.ganhos.items())); P_ = np.abs(np.fft.rfft(z.mean(0) * np.hanning(z.shape[1]))) ** 2; f = np.fft.rfftfreq(z.shape[1], 1 / SR); B = [(30, 80), (80, 200), (200, 500), (500, 1200), (1200, 3000), (3000, 7000), (7000, 15000)]; b = [10 * np.log10(P_[(f >= a) & (f < c)].sum() / P_.sum()) for a, c in B]; lado = ((z[0] - z[1]) ** 2).mean() / ((z[0] + z[1]) ** 2).mean(); print('  faixas ' + '  '.join(f'{a}-{c}: {q:.0f}' for (a, c), q in zip(B, b)) + f'   largura {lado:.2f}  crista {20 * np.log10(np.abs(z).max() / np.sqrt((z ** 2).mean())):.0f} dB')


def _faz(nome):
    f, titulo, onde, vol, k = LISTA[nome]; M = f(); z = M.pronto(vol, **k); q = np.sqrt((z ** 2).mean(0)); q = np.array([20 * np.log10(np.sqrt((p ** 2).mean()) + 1e-6) for p in np.array_split(q, 24)]); vazio = [i for i, a in enumerate(q) if a < q.max() - 20]; vazio and print(f'  ATENÇÃO {nome}: trecho quase mudo em {vazio} de 24'); a, b = grava(nome, z, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../musica')); return nome, a, b, titulo, onde, volume_lufs(z)


def pontos_js(res):
    import json, re
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../3d/som/musicas.js'); D = {}
    if os.path.exists(p): s = open(p, encoding='utf8').read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1])
    for n, a, b, t, o, _ in res: D[n] = {'loop': 1, 'a': a, 'b': round(b, 5), 't': t}
    open(p, 'w', encoding='utf8').write('// Gerado por scripts/som/musicas.py: não editar. Pontos do laço (segundos) e título de cada música.\nconst MUSICAS_NOVAS = ' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n')


if __name__ == '__main__':
    import importlib
    for q in ('musicas2', 'musicas3', 'musicas4', 'musicas5', 'musicas6', 'musicas7'):
        if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), q + '.py')): LISTA.update(importlib.import_module(q).LISTA)
    arg = sys.argv[1:]
    if arg and arg[0] == 'confere': confere(arg[1:] or list(LISTA)); sys.exit()
    if arg and arg[0] == 'raiox': [raiox(q) for q in arg[1:]]; sys.exit()
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex: res = []; [(res.append(r), print(f'{r[0]}: {r[2] - r[1]:.0f} s, {r[5]:.1f} LUFS, "{r[3]}" ({r[4]})', flush=True)) for r in ex.map(_faz, arg or list(LISTA))]
    pontos_js(res)
