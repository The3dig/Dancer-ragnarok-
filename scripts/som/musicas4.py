"""Mais masmorras e lugares fechados: Mina, Cripta, Torre, Abismo, Primeira Raiz e Eco (24/12). Ver musicas.py."""
from musicas import *
from musicas3 import motor, golpes
LISTA = {}


def musica(nome, titulo, onde, volume=-16.5, **k):
    def d(f): LISTA[nome] = (f, titulo, onde, volume, k); return f
    return d


@musica('m_mina', 'Martelo e Pedra', 'Mina da Forja', bateria=-10, tambor=-9.5)
def _():
    M = Mesa(106, 44 * 4, 'caverna', 41); P = ['Dm', 'Dm', 'C', 'Dm', 'F', 'C', 'G', 'Dm']; B = ['Bb', 'F', 'C', 'Dm', 'Bb', 'F', 'G', 'A']
    a = 'D3:1! D3:.5 F3:.5 G3:1 A3:1 A3:1.5 G3:.5 F3:1 D3:1 E3:1! E3:.5 G3:.5 C4:1 G3:1 F3:1 E3:1 D3:2 F3:1! F3:.5 A3:.5 C4:1 D4:1 C4:1.5 A3:.5 G3:2 B3:1 G3:1 A3:1 B3:1 A3:1 F3:.5 E3:.5 D3:2'
    b = 'D4:1.5! C4:.5 Bb3:1 F4:1 A3:1 C4:1 F4:2 E4:1.5! D4:.5 C4:1 G3:1 A3:3 r:1 D4:1.5! C4:.5 Bb3:1 F4:1 A4:1.5! G4:.5 F4:1 C4:1 B3:1 D4:1 G4:1 F4:1 E4:3 r:1'
    M.ritmo(0, 176, .5, {'bigorna': '..x...x.' + '..x..ox.', 'taiko': 'X...X.o.' + 'X...X.xo'}, .85, .5); M.ritmo(16, 176, .5, {'corrente': '.......o' + '....o...', 'doum': 'X.x.X.xx'}, .6, .4); M.ritmo(48, 176, .25, {'ka': '..o...o...o.o.o.'}, .6, .4); [M.b('gota', R.uniform(0, 176), R.uniform(.3, .8), .6, .9) for _ in range(26)]
    def turma(i, t, v=1., alto=False):   # o coro dos mineiros: uma sílaba por nota
        b0 = i
        with M.como('melodia'):
            for tk in t.split():
                n, d = tk.split(':'); f = 1.2 if d.endswith('!') else 1; d = float(d.rstrip('!~'))
                if n != 'r': M.n(coro, b0, d * .86, n, .72 * f, v, .5, vog='o', atq=.05, sol=.14); M.n(coro, b0, d * .86, midi(n) + (12 if alto else -12), .55 * f, v * .7, .5, vog='o', atq=.05, sol=.14)
                b0 += d
    motor(M, stacc, 0, repete(['Dm'], 4), 4, ['X0', None, 0, 0, 'X7', None, 0, 0], .5, 2, .55, corpo='cello'); motor(M, stacc, 16, P + P + B + P + P, 4, ['X0', None, 0, 0, 'X7', None, 0, 0], .5, 2, .55, corpo='cello')
    turma(16, a); arp(M, marimba, 48, P, 4, [0, 2, 3, 2, 4, 3, 2, 3], 57, 81, .55, .8, .4); M.canta('trompa', 48, a, .6, .45, .1, 0); M.canta('cello', 80, b, .8, .45, -.1); M.canta('trompa', 80, b, .6, .5, .2); colcha(M, cordas, 80, B, 4, 53, 72, 4, .42, .6); arp(M, marimba, 80, B, 4, [0, 2, 3, 2, 4, 3, 2, 3], 57, 81, .45, .7, .4)
    turma(112, a, 1., True); M.canta('trompa', 112, a, .55, .45, .1, 0); colcha(M, cordas, 112, P, 4, 50, 70, 4, .4, .6); arp(M, salterio, 144, P, 4, [0, 2, 4, 3, 5, 4, 3, 2], 62, 88, .5, .5, .45); turma(144, a, .8)
    return M


@musica('m_cripta', 'Cartas no Escuro', 'Cripta das Cartas', -17)
def _():
    M = Mesa(132, 64 * 3, 'salao', 42); A = ['Em', 'B7/D#', 'Em/D', 'A/C#', 'C', 'Am', 'B7', 'B7']; A2 = A[:6] + ['B7', 'Em']; B = ['G', 'D/F#', 'Em', 'Bm', 'C', 'G/B', 'F#dim', 'B7']; P = A + A + A2 + B + B + A + A2 + A
    a = 'E5:1! B4:.5 G4:.5 B4:1 D#5:1 F#5:1 B4:1 G5:1! E5:.5 B4:.5 E5:1 C#5:1 E5:1 A5:1! G5:1 E5:.5 C5:.5 G4:1 A4:1 C5:1 E5:1 F#5:1 D#5:1 B4:1 A4:2 r:1'; a2 = 'E5:1! B4:.5 G4:.5 B4:1 D#5:1 F#5:1 B4:1 G5:1! E5:.5 B4:.5 E5:1 C#5:1 E5:1 A5:1! G5:1 E5:.5 C5:.5 G4:1 A4:1 C5:1 E5:1 D#5:1 F#5:.5 A5:.5 B5:1 E5:2 r:1'
    b = 'B4:2 D5:1 A4:2 F#4:1 G4:1 B4:1 E5:1 D5:3 E5:1.5! D5:.5 C5:1 B4:2 G4:1 A4:1 C5:1 E5:1 D#5:2 r:1'
    baixos(M, pizz, 0, P, 3, [(0, 1, 0), (1, .6, 12), (2, .6, 7)], 2, .55, .85, .3); arp(M, salterio, 0, P[:8], 3, [0, 3, 2, 4, 3, 2], 52, 79, .45, .7, .35); M.ritmo(24, 192, .5, {'osso': 'o.x.o.' + 'o.x.oo', 'relogio': 'o.....'}, .6, .4)
    M.dedilha(salterio, 24, a, .9, .4, 0, .7); M.dedilha(salterio, 48, a2, .9, .4, 0, .7); arp(M, celesta, 48, A2, 3, [None, None, 3, 4, 5, 4], 64, 90, .4, .6, .5); M.canta('clarineta', 48, 'E4:3 D#4:3 D4:3 C#4:3 C4:3 A3:3 B3:3 E4:2 r:1', .5, .45, -.25)
    M.canta('violino', 72, b, .6, .5, -.2); colcha(M, cordas, 72, B + B, 3, 52, 71, 4, .3, .55); M.canta('violino', 96, b, .6, .5, -.2); M.canta('voz', 96, b, .4, .7, .2); arp(M, harpa, 72, B + B, 3, [0, 2, 3, 4, 3, 2], 47, 79, .42, .7, .4)
    M.dedilha(salterio, 120, a, .85, .4, 0, .7); M.canta('oboe', 120, a, .4, .4, .2); M.dedilha(salterio, 144, a2, .85, .4, 0, .7); M.canta('oboe', 144, a2, .42, .4, .2); colcha(M, coro, 120, A + A2, 3, 50, 70, 4, .4, .5, vog='u'); M.dedilha(celesta, 168, a, .8, .5, 0, .55); colcha(M, vidro, 168, A, 3, 66, 86, 3, .4, .5, .6)
    for i in range(24, 192, 24): M.n(tubular, i, 2, 'E4', .4, .5, .7)
    return M


@musica('m_torre', 'Cada Andar, um Juramento', 'Torre do Cisma', -16, tambor=-9)
def _():
    M = Mesa(92, 40 * 4, 'catedral', 43); P = ['Fm', 'Db', 'Bbm', 'C', 'Fm', 'Ab', 'Db', 'C']; S = ['Fm', 'Gm7b5', 'Ab', 'Bbm', 'C', 'Db', 'Eb', 'C']; a = 'F4:1.5 G4:.5 Ab4:1 C5:1 Bb4:1.5! Ab4:.5 F4:2 Db4:1 F4:1 Bb4:1.5 C5:.5 G4:3 r:1 F4:1.5 G4:.5 Ab4:1 C5:1 Eb5:1.5! Db5:.5 C5:2 Db5:1 C5:.5 Bb4:.5 Ab4:1 F4:1 G4:2 E4:1 r:1'
    sobe = [0, 7, 12, 'X15', 12, 7, 12, 19]; motor(M, stacc, 0, ['Fm'] * 4 + P + P + S + P + P[:4], 4, sobe, .5, 2, .52, corpo='cello')
    bordao(M, 0, ['Fm'] * 4 + P + P + S + P + P[:4], 4, 'F1', .55, .8, .25, 480); M.ritmo(0, 160, 1, {'taikao': 'X...' + 'X..x', 'timpano': '..x.' + '..xx'}, .75, .45); M.ritmo(48, 160, .5, {'taiko': 'x..x..x.' + 'x..x.xxx'}, .7, .4)
    M.canta('trompa', 16, a, .75, .55, -.2, -1); M.canta('trompa', 48, a, .7, .55, -.2); colcha(M, coro, 48, P, 4, 48, 68, 4, .55, .65, vog='o'); colcha(M, cordas, 48, P, 4, 53, 74, 4, .4, .6)
    M.canta('voz', 80, 'Ab4:2 C5:2 Bb4:2 Db5:2 C5:2 Eb5:2 Db5:2 F5:2! E5:2 G5:2! F5:2 Ab5:2! G5:2 Bb5:2! G5:3 r:1', .55, .75, .1); colcha(M, coro, 80, S, 4, 53, 76, 4, .6, .7, vog='a'); colcha(M, cordas, 80, S, 4, 56, 80, 4, .5, .6); M.b('sobe', 108.2, 1)
    M.canta('trompa', 112, a, .75, .5, -.2); M.dedilha(metais, 112, a, .6, .45, 0, .85); M.canta('violino', 112, a, .55, .45, .25, 1); colcha(M, coro, 112, P, 4, 55, 77, 4, .75, .8, vog='a'); colcha(M, metais, 112, P, 4, 41, 61, 3, .6, .5, corpo='trombone'); M.b('prato', 112, .9); M.ritmo(112, 144, .25, {'caixa': 'x..o..x.x..o..oo'}, .55, .4); M.canta('cello', 144, 'F3:4 Db3:4 Bb2:4 C3:3 r:1', .6, .5, 0)
    T = ['Fm'] * 4 + P + P + S + P + P[:4]
    for i in range(0, 160, 16): M.n(sino, i, 4, baixo(T[i // 4], 3), .7, .7, .6)
    return M


@musica('m_abismo', 'Queda sem Fundo', 'Abismo do Cisma', -17, grave_=1.5, melodia=-5, harmonia=-6.5)
def _():
    M = Mesa(63, 26 * 4, 'vazio', 44); P = ['Ebm', 'E', 'Ebm', 'A', 'Ebm', 'B', 'Abm', 'Bb']; T = ['Ebm', 'Ebm'] + P + P + P
    bordao(M, 0, T, 4, 'Eb1', .6, .85, .3, 380); [M.n(rosnado, i, 3.6, (lambda r: r + 12 if r < 27 else r)(baixo(T[i // 4], 1)), .6, .8, .6) for i in range(0, 104, 12)]
    M.ritmo(0, 104, .5, {'baque': 'X.o.............', 'metal': '..........o.....'}, .8, .6); M.ritmo(40, 104, .25, {'osso': '......o..o......', 'taiko': 'x..............o'}, .5, .7)
    M.canta('voz', 8, 'Bb4:3 B4:1 G#4:4 Bb4:2 Gb4:2 E4:4 Eb4:2 Gb4:1 Bb4:1 B4:3 Gb4:1 Ab4:2 Cb5:2 Bb4:3 r:1', .55, .95, -.1); colcha(M, coro, 8, P, 4, 39, 59, 4, .5, .8, vog='m'); colcha(M, coro, 40, P, 4, 51, 70, 4, .5, .8, vog='u'); colcha(M, cordas, 40, P, 4, 63, 82, 3, .3, .55, trem=8)
    M.canta('cello', 40, 'Eb3:3 Gb3:1 G#3:2 B3:2 Bb3:4 A3:2 C#4:2 Eb4:3! D4:1 Gb3:2 B3:2 Ab3:3 Cb4:1 Bb3:2 D3:2', .7, .7, .1); M.canta('voz', 72, 'Eb5:3! D5:1 E5:3 B4:1 Bb4:2 Gb5:2 E5:4 Eb5:2 Bb4:2 Gb4:2 B4:2 Ab4:2 Eb5:2 D5:3 r:1', .55, .95, .1); colcha(M, coro, 72, P, 4, 51, 74, 4, .65, .85, vog='o'); colcha(M, cordas, 72, P, 4, 58, 82, 4, .42, .6, trem=9); M.b('gongo', 72, .8); M.b('gongo', 8, .5); M.b('sobe', 69.6, .8)
    for i in range(1, 26, 3): M.n(vidro, i * 4, 3, tons(T[i], 80, 92)[:2], .35, .6, .9)
    return M


@musica('m_raiz', 'A Primeira Raiz', 'Templo da Primeira Raiz', -17)
def _():
    M = Mesa(76, 32 * 4, 'caverna', 45); P = ['Bm', 'A', 'G', 'Bm', 'Em', 'Bm', 'G', 'F#m']; B = ['G', 'D/F#', 'Em', 'Bm', 'G', 'A', 'F#m', 'Bm']; T = P[:4] + P + B + P + P[:4]
    bordao(M, 0, T, 4, 'B1', .55, .8, .3, 520); arp(M, marimba, 0, T, 4, [0, None, 2, 3, None, 2, 4, None, 3, None, 2, 1, None, 2, 3, None], 47, 74, .5, .85, .5, .25, .5); M.ritmo(0, 128, .5, {'doum': 'X..o..x.', 'osso': '..o..o.o'}, .6, .5); M.ritmo(48, 112, 1, {'taikao': 'X...', 'taiko': '..xo'}, .55, .6); [M.b('gota', R.uniform(0, 128), R.uniform(.3, .8), .6, .9) for _ in range(34)]
    a = 'B4:1.5 C#5:.5 D5:1 F#5:1 E5:1.5 C#5:.5 A4:2 B4:1 D5:1 G5:1.5! F#5:.5 F#5:3 r:1 E5:1 G5:1 B5:1.5! A5:.5 F#5:1.5 D5:.5 B4:2 D5:1 B4:1 G4:1 B4:1 A4:1 C#5:1 F#4:1 r:1'; b = 'D5:2 B4:1 G4:1 A4:1.5 D5:.5 F#5:2! G5:1 F#5:1 E5:1 B4:1 D5:3 r:1 B4:1 D5:1 G5:2! E5:1 C#5:1 A4:1 E5:1 F#5:1.5 E5:.5 C#5:1 A4:1 B4:3 r:1'
    M.canta('ney', 16, a, .8, .65, -.1); arp(M, harpa, 48, B + P, 4, [0, 2, 3, 5, 4, 3, 2, 4], 47, 83, .45, .7, .45); M.canta('voz', 48, b, .5, .8, .1); colcha(M, coro, 48, B, 4, 47, 66, 4, .5, .7, vog='m'); M.canta('ney', 80, a, .7, .6, -.15); M.canta('violino', 80, a, .45, .55, .25, -1); colcha(M, coro, 80, P, 4, 50, 74, 4, .55, .7, vog='o'); colcha(M, cordas, 80, P, 4, 50, 73, 4, .4, .6); M.canta('ney', 114, 'F#5:2~ E5:1 D5:1 B4:4~ D5:2 B4:4~', .55, .8, -.2)
    return M


@musica('m_eco', 'Eco Selado', 'Templo do Eco Selado', -17)
def _():
    M = Mesa(84, 36 * 4, 'vazio', 46); P = ['Gm', 'Eb', 'Bb', 'F', 'Cm', 'Gm', 'Ab', 'D']; T = P[:4] + P + P + P + P; m1 = ['G4:.5! Bb4:.5 D5:1 r:2', 'G4:.5! Bb4:.5 Eb5:1 r:2', 'F4:.5! Bb4:.5 D5:1 r:2', 'F4:.5! A4:.5 C5:1 r:2', 'G4:.5! C5:.5 Eb5:1 r:2', 'G4:.5! Bb4:.5 D5:1 r:2', 'Ab4:.5! C5:.5 Eb5:1 r:2', 'F#4:.5! A4:.5 D5:1 r:2']
    for i, c in enumerate(T):   # cada frase volta três vezes, mais longe: o templo responde
        t = m1[P.index(c)] if i >= 4 else m1[i]
        for k, (vv, e) in enumerate(((1., .4), (.5, .7), (.25, 1.))): M.dedilha([vibrafone, celesta, celesta][k], i * 4 + k * 1.5, t.replace(' r:2', ''), vv, e, [0, 1, 1][k], .62)
    bordao(M, 0, T, 4, 'G1', .5, .75, .3, 500); a = 'D5:3 Bb4:1 G4:4 F4:1 Bb4:1 D5:2 C5:4 Eb5:2 C5:2 D5:2 Bb4:2 C5:2 Eb5:2! D5:3 r:1'
    M.canta('voz', 48, a, .5, .9, .1); colcha(M, vidro, 48, P, 4, 67, 87, 3, .4, .5, .7); colcha(M, cordas, 48, P, 4, 50, 70, 4, .3, .6); M.canta('cello', 80, a, .7, .6, -.15, -1); M.canta('voz', 82, a.replace('C5:2 Eb5:2! D5:3 r:1', 'C5:2 r:4'), .3, 1., .5); colcha(M, coro, 80, P, 4, 50, 70, 4, .5, .7, vog='u'); M.ritmo(48, 144, .5, {'taikao': 'X.......', 'doum': '...o..o.', 'gota': '.....o..'}, .6, .7); M.canta('violino', 112, a, .55, .6, -.2); M.canta('violino', 113.5, a.replace('C5:2 Eb5:2! D5:3 r:1', 'C5:2 r:4.5'), .26, .9, .4); colcha(M, coro, 112, P, 4, 55, 75, 4, .5, .7, vog='o'); colcha(M, cordas, 112, P, 4, 50, 74, 4, .42, .6)
    return M
