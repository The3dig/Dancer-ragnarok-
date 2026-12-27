"""As batalhas especiais: cada tipo de chefe com a sua música (24/12). Ver musicas.py."""
from musicas import *
LISTA = {}


def musica(nome, titulo, onde, volume=-14.8, **k):
    k = {'tambor': -8.5, 'bateria': -10.5, 'baixo': -9.5, 'harmonia': -7.5, 'melodia': -4.2, 'movimento': -9, **k}
    def d(f): LISTA[nome] = (f, titulo, onde, volume, k); return f
    return d


def motor(M, inst, ini, prog, cada, passos, cel, oit=2, v=.6, vol=1., eco=.2, **k):
    """ostinato: passos = intervalos por casa (None = pausa; 'X' na frente = acento), ajustados ao acorde"""
    with M.como('movimento'):
        for i, c in enumerate(prog):
            r = baixo(c, oit); r = r - 12 if r > 12 * (oit + 1) + 9 else r; cl = acorde(c)[2]; b = 0.; j = 0
            while b < cada - 1e-6:
                q = passos[j % len(passos)]
                if q is not None:
                    a = isinstance(q, str); q = int(q[1:]) if a else q
                    if q % 12 and (r + q) % 12 not in cl and q % 12 not in (1, 2): q = min((x for x in range(q - 4, q + 5) if (r + x) % 12 in cl), key=lambda x: abs(x - q))
                    M.n(inst, ini + i * cada + b, cel, r + q, v * (1.32 if a else .9), vol, eco, .004, **k)
                b += cel; j += 1


def golpes(M, inst, b, notas, v=.95, vol=1., eco=.4, d=.4, **k):
    """acordes secos da orquestra inteira, um em cada tempo da lista"""
    with M.como('harmonia'):
        for t, a in notas:
            V = vozes([a], 43, 72, 4)[0]; M.n(inst, b + t, d, V, v, vol, eco, .003, **k); M.n(stacc, b + t, d, [q + 12 for q in V], v, vol * .8, eco, .003); M.b('timpano', b + t, v, .9); M.b('taikao', b + t, v, .8)


@musica('b_kravenox', 'Sangue do Meu Sangue', 'Kravenox, no topo da Torre', -14.3, grave_=1.2)
def _():
    M = Mesa(150, 66 * 4, 'catedral', 31); A = ['Dm', 'Bb', 'Gm', 'A', 'Dm', 'F', 'Gm', 'A']; B = ['Bb', 'C', 'Dm', 'Dm', 'Bb', 'Gm', 'A', 'A']; Q = ['Dm', 'F/C', 'C', 'C/E', 'Bb', 'Gm', 'Dm', 'A7sus4']
    os_ = ['X0', 0, 12, 0, 'X0', 0, 10, 12, 'X0', 0, 12, 0, 'X7', 12, 10, 7]; dr = {'taiko': 'X..xx.x.X..xx.xx', 'taikao': 'X.......X.....X.', 'bumbo': 'X..X..X.X..X..X.', 'caixa': '....X.......X..o', 'choca': 'x.o.x.o.x.o.x.oo'}
    # entrada: o motor liga, as cinzas sobem
    motor(M, stacc, 0, ['Dm'] * 4, 4, os_, .5, 2, .62, corpo='cello'); M.ritmo(0, 8, .5, {'taikao': 'X.......', 'taiko': '....x.x.'}, .8); M.ritmo(8, 16, .5, {'taikao': 'X...X...', 'taiko': 'x.x.xxxx'}, .9); M.b('sobe', 11.8, 1); M.n(rosnado, 0, 7, 'D2', .8, .8); M.n(rosnado, 8, 7, 'Bb1', .85, .8)
    # A: os dois irmãos (o tema, em fúria)
    t = 'D4:2 E4:1 F4:1 A4:4! G4:2 F4:1 E4:1 D4:2 E4:2 D4:2 E4:1 F4:1 Bb4:4! A4:6 r:2 '; t2 = 'D4:2 E4:1 F4:1 A4:4! C5:2 Bb4:1 A4:1 G4:2 F4:2 Bb4:2 A4:1 G4:1 F4:2 G4:2 A4:6! r:2'
    AA = ['Dm', 'Dm', 'Gm', 'A7sus4', 'Bb', 'Gm', 'A', 'A']; A2 = ['Dm', 'Dm', 'F', 'Gm', 'Bb', 'Gm', 'A', 'A']
    motor(M, stacc, 16, AA + A2, 4, os_, .5, 2, .62, corpo='cello'); motor(M, stacc, 48, A2, 4, [None, None, 'X12', 15, None, None, 'X12', 19], .5, 3, .5); M.ritmo(16, 80, .25, dr, 1.0, .2); M.canta('trompa', 16, t + t2, .8, .45, -.15); M.canta('trompa', 16, t + t2, .65, .4, .15, -1); colcha(M, metais, 16, AA + A2, 4, 43, 62, 3, .66, .55, corpo='trombone'); colcha(M, coro, 48, A2, 4, 50, 70, 4, .7, .65, vog='a')
    # B: aço contra aço
    f = 'D5:.5! F5:.5 Bb5:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 E5:.5! G5:.5 C6:.5 Bb5:.5 A5:.5 G5:.5 F5:.5 E5:.5 F5:.5! A5:.5 D6:1! C6:.5 A5:.5 F5:.5 G5:.5 A5:1 F5:.5 D5:.5 A4:1 D5:1 D5:.5! F5:.5 Bb5:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 G5:.5! A5:.5 Bb5:1 G5:.5 F5:.5 E5:.5 D5:.5 C#5:.5! E5:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 C#5:.5 E5:.5 G5:.5 A5:.5 C#6:.5 E6:2!'
    M.canta('violino', 80, f, .7, .35, -.25); M.canta('violino', 80, f, .5, .35, .3, -1); motor(M, stacc, 80, B, 4, ['X0', None, 0, 'X0', None, 0, 'X0', 0], .5, 2, .7, corpo='cello'); golpes(M, metais, 80, [(i * 4 + q, c) for i, c in enumerate(B) for q in ((0, 1.5, 3) if i % 2 == 0 else (0, 1.5))], .85, .8); M.ritmo(80, 108, .25, {**dr, 'caixa': 'X..x..x.X..x..x.'}, .95, .2); M.b('sobe', 106.4, 1)
    # a lembrança: a canção de ninar da Lyra no meio da luta
    n = 'D4:1.5 E4:.5 F4:1 A4:3 G4:1 F4:1 E4:1.5 D4:.5 E4:4 r:2 D4:1.5 E4:.5 F4:1 Bb4:3! A4:1 G4:1 F4:1.5 E4:.5 D4:4 r:2'
    M.b('gongo', 112, .8); M.dedilha(caixinha, 112, n, 1.0, .7, 1, .7); M.canta('voz', 112, n, .5, .8, .1, 1); arp(M, harpa, 112, Q, 4, [0, 2, 3, 4, 5, 4, 3, 2], 45, 79, .5, .8, .5); colcha(M, cordas, 112, Q, 4, 50, 70, 4, .3, .6); M.ritmo(112, 144, .5, {'taikao': 'X.x.....'}, .5, .5); M.ritmo(136, 144, .25, {'caixa': 'oooooooooxoxxxxx' * 2}, .5); M.b('sobe', 138, 1)
    # final: tudo
    motor(M, stacc, 144, AA + A2, 4, os_, .5, 2, .66, corpo='cello'); motor(M, stacc, 144, AA + A2, 4, ['X12', 15, 19, 15, 'X12', 15, 19, 24], .5, 3, .5); M.ritmo(144, 208, .25, {**dr, 'caixa': '....X..o....X.xx'}, 1.05, .2); M.canta('trompa', 144, t + t2, .75, .45, -.15); M.canta('trompa', 144, t + t2, .6, .4, .15, -1); M.canta('violino', 144, t + t2, .6, .4, .2, 1); colcha(M, coro, 144, AA + A2, 4, 55, 77, 4, .85, .8, vog='a'); colcha(M, metais, 144, AA + A2, 4, 43, 62, 3, .75, .6, corpo='trombone'); M.b('prato', 144, 1); M.b('prato', 176, .9); M.n(sino, 144, 4, 'D3', .8, .8, .5)
    # segunda subida: um tom de agonia acima
    C = ['Bb', 'Bb', 'C', 'C', 'Dm', 'Dm', 'Gm', 'Gm', 'Bb', 'C', 'A', 'A']; motor(M, stacc, 208, C, 4, os_, .5, 2, .66, corpo='cello'); M.canta('violino', 208, 'F5:3! D5:1 Bb4:2 D5:2 G5:3! E5:1 C5:2 E5:2 A5:3! F5:1 D5:2 F5:2 Bb5:3! A5:1 G5:2 F5:2 D5:2 F5:2 E5:2 G5:2 A5:4 C#5:2 E5:2', .7, .4, -.2); M.canta('trompa', 208, 'Bb3:4 F4:4 C4:4 G4:4 D4:4 A4:4 G4:4 Bb4:4 F4:4 G4:4 A4:4 E4:4', .6, .4, .2); colcha(M, coro, 208, C, 4, 55, 77, 4, .85, .75, vog='a'); M.ritmo(208, 256, .25, {**dr, 'tom': '..........xx.xxx'}, 1.0, .2); golpes(M, metais, 256, [(0, 'A'), (1.5, 'A'), (3, 'A'), (4, 'A'), (5.5, 'A'), (7, 'A7')], .95, .9); M.b('sobe', 258, 1); M.ritmo(256, 264, .5, {'taiko': 'X.xX.xXx' * 2, 'taikao': 'X..X..X.'}, 1)
    return M


@musica('b_guardioes', 'Juramento de Ferro', 'Guardiões e cavaleiros', -14.8)
def _():
    M = Mesa(176, 96 * 3, 'salao', 32); P = ['Gm', 'Gm', 'Eb', 'Bb/D', 'Cm', 'Cm', 'D', 'D', 'Gm', 'Bb', 'Eb', 'F', 'Cm', 'Eb', 'D', 'D']; B = ['Bb', 'Bb', 'F/A', 'F/A', 'Gm', 'Gm', 'Eb', 'Eb', 'Cm', 'Cm', 'Gm/Bb', 'Gm/Bb', 'Eb', 'Eb', 'D', 'D']; g = ['X0', 0, 7, 'X12', 7, 0]; dr = {'taikao': 'X.....' + 'X...x.', 'taiko': 'X..x.x' + 'X.xx.x', 'caixa': '..o..o' + '..o.xx', 'bumbo': 'X..x..'}
    a = 'G4:3! Bb4:2 D5:1 Eb5:3 D5:2 Bb4:1 C5:2 D5:1 Eb5:2 C5:1 D5:5 r:1 G4:2! Bb4:1 D5:2 F5:1 G5:3! F5:1 Eb5:1 D5:1 Eb5:2 C5:1 Bb4:2 G4:1 F#4:2 A4:1 D5:2 r:1'
    motor(M, stacc, 0, ['Gm'] * 8, 3, g, .5, 2, .6, corpo='cello'); M.ritmo(0, 24, .5, {'taikao': 'X.....', 'taiko': '...x.x'}, .8); M.canta('trompa', 0, 'G3:3 D4:3 G4:6! F4:3 D4:3 G3:6', .55, .6, -.3)
    motor(M, stacc, 24, P + P, 3, g, .5, 2, .62, corpo='cello'); M.ritmo(24, 120, .5, dr, .95, .25); M.canta('trompa', 24, a, .8, .4, -.15); M.canta('trompa', 72, a, .75, .4, -.2); M.dedilha(metais, 72, a, .55, .35, 0, .85, corpo='trompete'); colcha(M, metais, 24, P + P, 3, 43, 62, 3, .6, .5, corpo='trombone'); colcha(M, coro, 72, P, 3, 50, 70, 4, .7, .7, vog='o'); motor(M, stacc, 72, P, 3, ['X12', 15, 19, 24, 19, 15], .5, 3, .45)
    b = 'D5:4 F5:2 Eb5:1 D5:1 C5:3 A4:1 Bb4:3 D5:2 G5:1! G5:3 Bb4:3 C5:3 Eb5:2 G5:1! F5:1 Eb5:1 D5:3 Bb4:1 Bb4:2 Eb5:1 G5:3 F#5:3 A5:2! r:1'
    M.canta('violino', 120, b, .7, .45, -.2); M.canta('cello', 120, b, .55, .4, .2, -1); colcha(M, cordas, 120, B, 3, 50, 70, 4, .5, .6); arp(M, harpa, 120, B, 3, [0, 2, 3, 4, 3, 2], 46, 79, .5, .6, .4); M.ritmo(120, 168, .5, {'timpano': 'X.....' + 'x..x..', 'choca': 'x.oo.o'}, .75, .3); M.b('sobe', 161, 1)
    motor(M, stacc, 168, P + P, 3, g, .5, 2, .66, corpo='cello'); motor(M, stacc, 168, P + P, 3, ['X12', 15, 19, 24, 19, 15], .5, 3, .5); M.ritmo(168, 264, .5, {**dr, 'caixa': 'X.oX.o' + 'X.oXxx'}, 1.0, .25); M.canta('trompa', 168, a, .7, .4, -.15); M.dedilha(metais, 168, a, .7, .35, 0, .95, corpo='trompete'); M.canta('trompa', 216, a, .7, .4, -.15); M.canta('violino', 216, a, .65, .4, .2, 0); M.dedilha(metais, 216, a, .6, .35, 0, .95, corpo='trompete'); colcha(M, coro, 168, P + P, 3, 55, 76, 4, .85, .85, vog='a'); colcha(M, metais, 168, P + P, 3, 43, 62, 3, .75, .55, corpo='trombone'); M.b('prato', 168, 1); M.b('prato', 216, 1); M.b('gongo', 120, .7)
    golpes(M, metais, 264, [(i * 3 + q, c) for i, c in enumerate(['Gm', 'Eb', 'Cm', 'D', 'Gm', 'Eb', 'D', 'D']) for q in (0, 1.5)], .95, .9); M.ritmo(264, 288, .5, {'taiko': 'X..X..' * 3 + 'xxxxXX'}, 1, .25)
    return M


@musica('b_feras', 'A Terra Treme', 'Feras gigantes', -14.5, grave_=1.5)
def _():
    M = Mesa(146, 72 * 3.5, 'caverna', 33); I = ['E5'] * 8; P = ['Em', 'Em', 'F', 'F', 'Em', 'Em', 'Dm', 'F']; Q = ['Am', 'Am', 'Bb', 'Bb', 'C', 'C', 'F', 'B']; tr = {'taiko': 'X..x.x.' + 'X.xx.xx', 'taikao': 'X..X.X.', 'tom': '..x..x.' + '.xx.x.x', 'osso': 'o.oo.o.' + 'o.o.ooo'}
    rs = lambda b, c, v=.85: [M.n(rosnado, b + q, d, baixo(c, 1), v, 1, .3) for q, d in ((0, 1.2), (1.5, .8), (2.5, .8))]
    for i in range(8): rs(i * 3.5, ['E5', 'E5', 'F', 'E5'][i % 4], .7 + .03 * i)
    M.ritmo(0, 28, .5, {'taikao': 'X..X.X.', 'taiko': '.......' + '..x.xxx'}, .95, .3); a = 'E4:1.5! F4:1 E4:1 G4:1.5 F4:1 E4:1 A4:1.5! Bb4:1 A4:1 F4:3.5 E4:1.5! F4:1 E4:1 B4:1.5! A4:1 G4:1 A4:1.5 F4:1 D4:1 C4:1.5 F4:1 A4:1'
    for r, k in ((28, 0), (56, 1)):
        for i, c in enumerate(P): rs(r + i * 3.5, c)
        M.canta('trompa', r, a, .8, .4, -.15, -1); M.dedilha(metais, r, a, .7, .35, -1, .9, corpo='trombone'); motor(M, stacc, r, P, 3.5, ['X12', 13, 12, 'X12', 15, 'X19', 15], .5, 2, .5); M.ritmo(r, r + 28, .5, tr, 1.0, .3)
        if k: colcha(M, coro, r, P, 3.5, 48, 67, 4, .8, .8, vog='o'); M.canta('trompa', r, a, .6, .4, .2)
    with M.como('harmonia'):
        for i, c in enumerate(Q + Q):
            for q in (0, 1.5, 2.5): M.n(coro, 84 + i * 3.5 + q, .55, vozes([c], 50, 72, 4)[0], .95, 1, .45, vog='a', atq=.03, sol=.12)
    motor(M, stacc, 84, Q + Q, 3.5, ['X0', 0, 0, 'X12', 0, 'X7', 0], .5, 2, .65, corpo='cello'); M.ritmo(84, 140, .5, {**tr, 'bumbo': 'X..X.X.'}, 1.0, .3); M.canta('violino', 112, 'A5:3.5! E5:1.5 A5:2 Bb5:3.5! F5:1.5 D5:2 E5:1.5 G5:2 C6:3.5! A5:1.5 F5:2 D#5:1.5 F#5:2', .6, .5, .2); M.b('gongo', 84, .9)
    # respira: só a pele e o osso, a fera cava por baixo
    M.ritmo(140, 168, .5, {'taikao': 'X......', 'osso': 'o.ox.o.', 'tom': '......x' + '....xxx'}, .8, .5); [M.n(rosnado, 140 + i * 7, 6, q, .75, 1.1, .5) for i, q in enumerate(('E1', 'F1', 'E1', 'Bb1'))]; M.canta('gaita', 140, 'E4:3.5 F4:1.5 E4:2 G4:3.5 F4:1.5 E4:2 A4:3.5 Bb4:1.5 A4:2 F4:3.5 D4:3.5', .5, .7, .1); M.b('sobe', 162.2, 1)
    for r in (168, 196):
        for i, c in enumerate(P): rs(r + i * 3.5, c, .95)
        M.canta('trompa', r, a, .8, .4, -.15); M.canta('trompa', r, a, .7, .4, .15, -1); M.dedilha(metais, r, a, .7, .35, 0, .95, corpo='trombone'); motor(M, stacc, r, P, 3.5, ['X12', 13, 12, 'X12', 15, 'X19', 15], .5, 3, .55); colcha(M, coro, r, P, 3.5, 55, 76, 4, .9, .9, vog='a'); M.ritmo(r, r + 28, .5, {**tr, 'bumbo': 'X..X.X.', 'caixa': '..X..X.'}, 1.05, .3); M.b('prato', r, 1)
    for i in range(8): rs(224 + i * 3.5, ['E5', 'E5', 'F', 'F', 'E5', 'E5', 'Bb', 'B'][i], .9)
    M.ritmo(224, 252, .5, {'taiko': 'X.xX.X.' + 'XxxX.Xx', 'taikao': 'X..X.X.', 'tom': '.x..x.x'}, 1, .3)
    return M


@musica('b_sombra', 'Sem Rosto', 'Sombras e reis do vazio', -14.8, grave_=1)
def _():
    M = Mesa(138, 60 * 4, 'catedral', 34); P = ['C#m', 'A', 'F#m', 'G#', 'C#m', 'E', 'D', 'G#']; B = ['F#m', 'C#m', 'D', 'A', 'F#m', 'C#m', 'G#sus4', 'G#']; m1 = 'C#5:1 G#4:1 D5:1 C#5:1 '; e = ['X0', None, 0, 12, None, 'X13', 12, 0]
    with M.como('cor'):
        for i in range(8): M.n(tubular, i * 4, 1, 'C#4', .6, .8, .6); M.n(tubular, i * 4 + 1, 1, 'G#3', .5, .7, .6); M.n(tubular, i * 4 + 2, 1, 'D4', .55, .7, .6)
    colcha(M, cordas, 0, ['C#m', 'C#m', 'D', 'D', 'F#m', 'F#m', 'G#', 'G#'], 4, 61, 80, 4, .5, .8, trem=9); M.n(rosnado, 0, 7, 'C#2', .7); M.n(rosnado, 8, 7, 'D2', .75); M.n(rosnado, 16, 7, 'F#1', .8); M.n(rosnado, 24, 7, 'G#1', .85); M.ritmo(0, 32, .5, {'taikao': 'X.....x.', 'metal': '....o...'}, .85, .45); M.b('sobe', 26.4, 1)
    dr = {'taikao': 'X.....X...X.....', 'taiko': 'X..x..x.X..x.xx.', 'caixa': '....X.......X...', 'choca': 'o.x.o.x.o.x.o.xx', 'bumbo': 'X.....X...X.....'}
    a = 'G#4:2! A4:1 G#4:1 E4:2 C#4:1 E4:1 F#4:2 A4:2 D#5:2! C5:1 G#4:1 C#5:1.5 D#5:.5 E5:2! B4:1 G#4:1 E4:2 F#4:1 A4:1 D5:2! C5:3 r:1'; P8 = ['C#m', 'A', 'F#m', 'G#', 'C#m', 'E', 'D', 'G#']
    motor(M, stacc, 32, P8 + P8, 4, e, .5, 2, .66, corpo='cello'); M.ritmo(32, 96, .25, dr, 1, .25); M.canta('violino', 32, a, .65, .45, -.2, 0); M.canta('trompa', 32, a, .7, .45, .1, -1); M.canta('trompa', 64, a, .7, .45, .1, -1); M.canta('voz', 64, a, .45, .7, .1); colcha(M, orgao, 32, P8 + P8, 4, 49, 68, 4, .5, .6, .4); colcha(M, coro, 64, P8, 4, 49, 68, 4, .7, .75, vog='o'); motor(M, stacc, 64, P8, 4, [None, None, 'X24', 25, 24, None, 'X24', 19], .5, 2, .45)
    M.canta('voz', 96, 'C#5:3 A4:1 G#4:4 F#4:2 A4:2 E4:3 r:1 F#5:3! C#5:1 E5:2 G#4:2 C#5:4 C5:3 r:1', .55, .8); colcha(M, orgao, 96, B, 4, 42, 66, 4, .5, .8, .5); colcha(M, cordas, 96, B, 4, 61, 80, 4, .45, .7, trem=9); M.ritmo(96, 128, .5, {'taikao': 'X.......', 'relogio': 'x.x.x.x.', 'osso': '...o..o.'}, .8, .5); arp(M, vidro, 96, B, 4, [3, None, 1, None, 2, None, 0, None], 73, 92, .4, .6, .6, .5, .8); M.b('sobe', 122.2, 1); M.b('gongo', 96, .8)
    motor(M, stacc, 128, P8 + P8, 4, e, .5, 2, .7, corpo='cello'); motor(M, stacc, 128, P8 + P8, 4, ['X24', 25, 24, 19, 'X24', 25, 24, 27], .5, 2, .5); M.ritmo(128, 192, .25, {**dr, 'tom': '......x.......xx'}, 1.05, .25); M.canta('violino', 128, a + ' ' + a, .7, .4, -.2, 0); M.dedilha(metais, 128, a + ' ' + a, .7, .4, 0, .9); M.dedilha(metais, 128, a + ' ' + a, .5, .4, -1, .9); colcha(M, coro, 128, P8 + P8, 4, 56, 78, 4, .9, .95, vog='a'); colcha(M, orgao, 128, P8 + P8, 4, 37, 61, 4, .5, .7, .4); M.b('prato', 128, 1); M.b('prato', 160, 1)
    golpes(M, metais, 192, [(i * 4 + q, c) for i, c in enumerate(['C#m', 'D', 'C#m', 'D', 'F#m', 'D', 'G#', 'G#']) for q in ((0, .75, 1.5) if i % 2 == 0 else (0, 1.5, 2.5))], .9, .9); M.ritmo(192, 224, .25, {'taiko': 'X..X..X.....x.xx', 'taikao': 'X..X..X.........', 'choca': 'x.o.x.o.x.o.x.oo'}, 1, .3); M.canta('voz', 192, 'G#5:4 A5:4 G#5:4 F#5:4 A5:4 F#5:4 D#5:4 C5:4', .5, .8, .1)
    motor(M, stacc, 224, ['G#', 'G#', 'G#', 'G#'], 4, ['X0', 1, 0, 1, 'X0', 1, 0, 4], .5, 2, .7, corpo='cello'); M.ritmo(224, 240, .5, {'taikao': 'X...X...', 'taiko': 'x.x.x.xx' + 'xxxxxxxx'}, .95, .3); M.n(coro, 224, 15, ['G#3', 'C4', 'D#4', 'G#4'], .7, 1, .5, vog='a'); M.b('sobe', 234.4, 1)
    return M


@musica('b_alfa', 'A Caçada', 'MVPs de campo e alfas', -14.8)
def _():
    M = Mesa(160, 68 * 4, 'praca', 35); P = ['Am', 'Am', 'F', 'G', 'Am', 'C', 'G', 'E']; B = ['F', 'G', 'Am', 'Am', 'F', 'G', 'E', 'E']; gal = {'bumbo': 'X.xx' * 4, 'taiko': 'X...x.xxX...x.xx', 'caixa': '....X..x....X.xx', 'pandeiro': 'o.xoo.xoo.xoo.xo'}
    M.canta('trompa', 0, 'A3:1.5! E4:.5 A4:2 r:4 A3:1.5! E4:.5 A4:1 G4:1 E4:4 A3:1.5! E4:.5 A4:1 C5:1 B4:2 G4:2 E4:7 r:1', .9, .7, -.35); M.canta('trompa', 4, 'A3:1.5~ E4:.5~ A4:2~', .5, .8, .5); M.ritmo(0, 16, .25, {'taiko': 'X...x...x...x.x.'}, .7); M.ritmo(16, 32, .25, {'bumbo': 'X.xx' * 4, 'taiko': 'X...x.xxX...x.xx'}, .9); motor(M, stacc, 16, ['Am'] * 4, 4, ['X0', None, 0, 0, 'X7', None, 7, 7], .25, 2, .6, corpo='cello')
    r = 'A4:.5! B4:.5 C5:.5 E5:.5 D5:.5 C5:.5 B4:.5 G4:.5 A4:.5! E5:.5 E5:.5 D5:.5 C5:.5 B4:.5 A4:1 A4:.5! C5:.5 F5:.5 E5:.5 C5:.5 A4:.5 F4:.5 A4:.5 B4:.5! D5:.5 G5:.5 F5:.5 D5:.5 B4:.5 G4:1 A4:.5! B4:.5 C5:.5 E5:.5 A5:1! G5:.5 E5:.5 G5:.5! E5:.5 C5:.5 E5:.5 G5:1 E5:1 D5:.5! B4:.5 G4:.5 B4:.5 D5:.5 G5:.5 F5:.5 D5:.5 E5:.5! D5:.5 B4:.5 G#4:.5 E4:2'
    h = 'A3:3! C4:1 E4:4 F4:3 E4:1 D4:4 C4:3! E4:1 G4:4 B4:3 A4:1 G#4:3 r:1'; g8 = ['X0', None, 0, 0, 'X7', None, 7, 7, 'X0', None, 0, 0, 'X12', None, 7, 7]
    for i in (32, 64): M.canta('violino', i, r, .75, .28, -.2); motor(M, stacc, i, P, 4, g8, .25, 2, .62, corpo='cello'); M.ritmo(i, i + 32, .25, gal, .9, .2)
    M.canta('gaita', 64, r, .5, .28, .3); M.canta('trompa', 64, h, .42, .45, .05); colcha(M, cordas, 64, P, 4, 50, 70, 4, .5, .6)
    b = 'C5:3! A4:1 B4:3 G4:1 C5:1.5 D5:.5 E5:2! E5:2 A4:2 F5:3! E5:1 D5:1 B4:1 G5:2! G#5:3 E5:1 B4:2 r:2'
    for i in (96, 128): M.canta('trompa', i, b, .8, .45, -.1); M.canta('trompa', i, b, .6, .45, .15, -1); motor(M, stacc, i, B, 4, g8, .25, 2, .62, corpo='cello'); M.ritmo(i, i + 32, .25, gal, .95, .2); colcha(M, metais, i, B, 4, 43, 62, 3, .65, .55, corpo='trombone'); motor(M, stacc, i, B, 4, ['X12', 15, 19, 15], .5, 3, .5)
    colcha(M, coro, 128, B, 4, 53, 74, 4, .75, .75, vog='a'); M.canta('violino', 128, b, .55, .4, .25, 1); M.b('prato', 96, .9); M.b('prato', 128, 1)
    M.ritmo(160, 176, .25, {'taiko': 'X..x..x.X..x..x.', 'palma': '....X.......X...', 'bumbo': 'X.......X.......'}, .95, .3); M.canta('trompa', 160, 'A4:.5! A4:.5 r:1 E4:.5! E4:.5 r:5 A4:.5! A4:.5 r:1 C5:.5! B4:.5 r:5', .9, .8, -.4); M.canta('trompa', 164, 'A3:.5! A3:.5 r:1 E4:.5! E4:.5 r:5 A3:.5! A3:.5 r:1 E4:.5! G4:.5', .8, .8, .4)
    for i in (176, 208): M.canta('violino', i, r, .7, .28, -.2); M.canta('gaita', i, r, .42, .28, .3); M.canta('trompa', i, h, .42, .45, .05); M.dedilha(metais, i, h, .4, .4, 0, .9, corpo='trompete'); motor(M, stacc, i, P, 4, g8, .25, 2, .64, corpo='cello'); M.ritmo(i, i + 32, .25, {**gal, 'caixa': 'X..xX..xX..xX.xx'}, 1.0, .2); colcha(M, coro, i, P, 4, 53, 74, 4, .8, .8, vog='a'); colcha(M, metais, i, P, 4, 43, 62, 3, .6, .5, corpo='trombone'); M.b('prato', i, 1)
    M.canta('violino', 240, r, .7, .28, -.2); M.ritmo(240, 272, .25, {'bumbo': 'X.xx' * 4, 'pandeiro': 'o.xoo.xoo.xoo.xo', 'palma': '....X.......X...'}, .85, .2); motor(M, stacc, 240, P, 4, g8, .25, 2, .6, corpo='cello')
    return M


@musica('b_capitulo', 'Página Arrancada', 'Chefes dos Capítulos', -14.8)
def _():
    M = Mesa(142, 60 * 4, 'salao', 36); P = ['F#m', 'D', 'Bm', 'C#', 'F#m', 'D', 'E', 'C#']; B = ['D', 'E', 'F#m', 'C#m', 'D', 'E', 'C#', 'C#']; pi = [0, 2, 3, 5, 4, 3, 2, 3]
    dr = {'bumbo': 'X.....x.X..x....', 'caixa': '....X.......X..o', 'taiko': 'x..x..x.x..x..xx', 'choca': 'x.oox.oox.oox.oo'}; a = 'C#5:1.5! D5:.5 C#5:1 A4:1 F#4:2 A4:1 D5:1 D5:1.5 C#5:.5 B4:1 F#5:1! E#5:2 C#5:2 F#5:1.5! E5:.5 C#5:1 A4:1 D5:1 F#5:1 A5:2! G#5:1.5 F#5:.5 E5:1 B4:1 C#5:3 r:1'.replace('E#5', 'F5')
    arp(M, piano, 0, P[:4] + P[:4], 4, pi, 54, 85, .55, 1, .3); M.ritmo(0, 16, .5, {'relogio': 'x.o.x.o.'}, .9, .3); M.ritmo(16, 32, .25, {'relogio': 'x.o.x.o.x.o.x.o.', 'bumbo': 'X.......X.......', 'taiko': '..............xx'}, .8, .3); M.b('sobe', 26.3, 1); M.n(rosnado, 16, 7, 'F#1', .7); M.n(rosnado, 24, 7, 'B1', .8)
    for i in (32, 64): arp(M, piano, i, P, 4, pi, 54, 85, .6, .9, .25); motor(M, stacc, i, P, 4, ['X0', None, 0, 'X0', None, 0, 'X0', 12], .5, 2, .68, corpo='cello'); M.ritmo(i, i + 32, .25, dr, .95, .2); M.canta('violino', i, a, .75, .4, -.15)
    M.canta('violino', 64, a, .5, .4, .25, -1); colcha(M, coro, 64, P, 4, 50, 70, 4, .65, .7, vog='o'); colcha(M, metais, 64, P, 4, 42, 61, 3, .6, .5, corpo='trombone')
    b = 'A5:2! F#5:1 D5:1 G#5:2 E5:1 B4:1 A5:1.5! G#5:.5 F#5:1 C#5:1 E5:2 G#4:2 F#5:1 A5:1 D6:2! B5:1.5 A5:.5 G#5:1 E5:1 F5:2 G#5:2 C#6:2! r:2'
    M.canta('violino', 96, b, .7, .4, -.15); M.canta('trompa', 96, 'F#4:4 E4:4 A4:4 G#4:4 F#4:2 A4:2 B4:4 C#5:4 G#4:4', .7, .45, .15); colcha(M, coro, 96, B, 4, 54, 76, 4, .85, .85, vog='a'); motor(M, stacc, 96, B, 4, ['X0', 0, 12, 'X0', 0, 12, 'X0', 12], .5, 2, .68, corpo='cello'); M.ritmo(96, 128, .25, {**dr, 'caixa': '....X..x....X.xx'}, 1, .2); M.b('prato', 96, 1)
    M.dedilha(celesta, 128, 'F#5:.5 A5:.5 C#6:1 r:1 A5:.5 F#5:.5 D5:.5 F#5:.5 A5:1 r:2 B4:.5 D5:.5 F#5:1 r:1 D5:.5 B4:.5 C#5:.5 F5:.5 G#5:1 r:2 F#5:.5 A5:.5 C#6:1 r:1 A5:.5 F#5:.5 D5:.5 F#5:.5 A5:1 r:2 E5:.5 G#5:.5 B5:1 r:1 G#5:.5 E5:.5 C#5:.5 F5:.5 G#5:1 r:2', 1, .6, 0, .7); M.ritmo(128, 160, .5, {'relogio': 'x.o.x.o.', 'taikao': 'X.......'}, .8, .4); colcha(M, vidro, 128, P, 4, 66, 85, 3, .5, .8, .5); M.canta('cello', 128, 'F#3:4 D3:4 B2:4 C#3:4 F#3:4 A3:4 G#3:4 F3:4', .55, .5, -.1); M.b('sobe', 154.3, 1); M.ritmo(152, 160, .25, {'caixa': 'o.o.o.o.oooooxxx' * 2}, .6)
    for i in (160, 192): arp(M, piano, i, P, 4, pi, 54, 85, .6, .7, .2); motor(M, stacc, i, P, 4, ['X0', None, 0, 'X0', None, 0, 'X0', 12], .5, 2, .7, corpo='cello'); motor(M, stacc, i, P, 4, ['X12', 15, 19, 24, 'X19', 15, 12, 15], .5, 3, .5); M.ritmo(i, i + 32, .25, {**dr, 'tom': '......x.......xx'}, 1.05, .2); M.canta('violino', i, a, .7, .4, -.15, 0); M.dedilha(metais, i, a, .65, .4, -1, .9); colcha(M, coro, i, P, 4, 54, 77, 4, .85, .85, vog='a'); colcha(M, metais, i, P, 4, 42, 61, 3, .65, .5, corpo='trombone'); M.b('prato', i, 1)
    golpes(M, metais, 224, [(i * 4 + q, c) for i, c in enumerate(['F#m', 'D', 'C#', 'C#7']) for q in (0, 1.5, 3)], .95, .9); M.ritmo(224, 240, .5, {'taiko': 'X..X..X.' * 3 + 'XxXxXxXx', 'taikao': 'X..X..X.'}, 1, .3)
    return M


@musica('b_bandeiras', 'Duas Bandeiras', 'Guerra e Arena das Facções', -14.8)
def _():
    M = Mesa(126, 56 * 4, 'praca', 37); P = ['Gm', 'Eb', 'Bb', 'F', 'Gm', 'Cm', 'D', 'D']; B = ['Bb', 'F/A', 'Gm', 'Eb', 'Bb', 'Cm', 'F', 'F']; F = ['Bb', 'F/A', 'Gm', 'Eb', 'Bb', 'Cm', 'F', 'D']; cx = {'caixa': 'X..xo.xoX.xoxoxx', 'bumbo': 'X.......X.......', 'timpano': 'X.......X.....x.', 'taikao': 'X...............'}
    M.ritmo(0, 16, .25, {'caixa': 'X..xo.xoX.xoxoxx', 'bumbo': 'X.......X.......'}, .95, .3)
    # chamada (esquerda, escura) e resposta (direita, clara)
    M.canta('trompa', 16, 'G4:.75! G4:.25 G4:1 D4:2 r:4 Bb4:.75! A4:.25 G4:1 F4:2 r:4 G4:.75! G4:.25 G4:1 D5:2! r:4 C5:.75 Bb4:.25 A4:1 F#4:2 r:4', .9, .5, -.55); M.dedilha(metais, 20, 'Bb4:.75! Bb4:.25 Bb4:1 Eb5:2 r:4 A4:.75! Bb4:.25 C5:1 F5:2 r:4 Eb5:.75! D5:.25 C5:1 G5:2! r:4 F#5:.75 E5:.25 D5:1 A4:2', .75, .5, 0, .9, corpo='trompete'); M.ritmo(16, 48, .25, cx, .9, .3); baixos(M, stacc, 16, ['Gm', 'Eb', 'Bb', 'F', 'Gm', 'Cm', 'D', 'D'], 4, [(0, .5, 0), (1, .5, 0), (1.5, .5, 7), (2, .5, 0), (3, .5, 0), (3.5, .5, 7)], 2, .7)
    a = 'G4:1.5! A4:.5 Bb4:1 D5:1 Eb5:2! Bb4:1 G4:1 F4:1 Bb4:1 D5:1.5 Bb4:.5 C5:3 r:1 Bb4:1.5! C5:.5 D5:1 G5:1! Eb5:1.5 D5:.5 C5:1 G4:1 A4:1 F#4:1 A4:1 C5:1 D5:3 r:1'; b = 'D5:1.5! Eb5:.5 F5:1 Bb5:1! A5:1.5 G5:.5 F5:2 D5:1 G5:1 Bb4:1 D5:1 G5:2! Eb5:1 Bb4:1 D5:1.5 F5:.5 Bb5:2! C5:1 Eb5:1 G5:1 Eb5:1 F5:2 A4:1 C5:1 F5:3 r:1'
    ps = [(0, .5, 0), (1, .5, 0), (1.5, .5, 7), (2, .5, 0), (3, .5, 0), (3.5, .5, 7)]
    M.canta('trompa', 48, a, .85, .4, -.25); M.canta('trompa', 48, a, .6, .4, 0, -1); colcha(M, metais, 48, P, 4, 43, 62, 3, .65, .5, corpo='trombone'); baixos(M, stacc, 48, P, 4, ps, 2, .7); M.ritmo(48, 80, .25, cx, .95, .3); colcha(M, coro, 48, P, 4, 48, 67, 4, .65, .7, vog='o')
    M.dedilha(metais, 80, b, .85, .4, 0, .92, corpo='trompete'); M.canta('violino', 80, b, .55, .4, .25); colcha(M, cordas, 80, B, 4, 53, 74, 4, .6, .7); baixos(M, stacc, 80, B, 4, ps, 2, .7); M.ritmo(80, 112, .25, {**cx, 'pandeiro': 'o.x.o.x.o.x.o.xo'}, .95, .3); arp(M, harpa, 80, B, 4, [0, 2, 3, 4, 5, 4, 3, 2], 46, 82, .5, .6, .3); M.b('prato', 80, .9)
    M.ritmo(112, 144, .25, {'taiko': 'X..x..x.X..x.xx.', 'taikao': 'X.......X.......', 'caixa': 'o.oxo.oxo.oxoxox'}, 1, .3); M.canta('trompa', 112, 'G3:2! D4:2 Eb4:4 F3:2! C4:2 D4:4 G3:2! D4:2 G4:4 F#4:4 D4:4', .7, .5, -.5); M.dedilha(metais, 114, 'Bb4:2 G4:4 Bb4:2! A4:2 F4:4 Bb4:2! Bb4:2 Eb5:4 A4:2 F#5:4!', .55, .5, 0, .85, corpo='trompete'); motor(M, stacc, 112, ['Gm', 'Eb', 'F', 'Bb', 'Gm', 'Cm', 'D', 'D'], 4, ['X0', 12, 7, 12], .5, 2, .6, corpo='cello'); M.b('sobe', 139, 1)
    b2 = b.rsplit(' ', 2)[0] + ' F#5:3 r:1'   # as duas juntas: é a mesma canção
    M.canta('trompa', 144, a, .8, .4, -.3); M.canta('trompa', 144, a, .6, .4, -.1, -1); colcha(M, coro, 144, P, 4, 55, 76, 4, .85, .85, vog='a'); M.dedilha(metais, 144, 'D5:4! G5:3 Eb5:1 F5:3 D5:1 A4:1.5 C5:.5 F5:2 D5:3! G5:1 G5:2 Eb5:2 F#5:2 A5:2! F#5:3 r:1', .6, .4, 0, .92, corpo='trompete'); baixos(M, stacc, 144, P, 4, ps, 2, .72); M.ritmo(144, 208, .25, {**cx, 'taiko': 'X..x..x.X..x.xx.'}, 1.0, .3); M.dedilha(metais, 176, b2, .8, .4, 0, .95, corpo='trompete'); M.canta('violino', 176, b2, .6, .4, .3); M.canta('trompa', 176, b2, .6, .4, -.3, -1); colcha(M, coro, 176, F, 4, 55, 77, 4, .85, .85, vog='a'); baixos(M, stacc, 176, F, 4, ps, 2, .72); colcha(M, metais, 144, P + F, 4, 43, 62, 3, .7, .5, corpo='trombone'); M.b('prato', 144, 1); M.b('prato', 176, 1)
    M.ritmo(208, 224, .25, {'caixa': 'X..xo.xoX.xoxoxx', 'bumbo': 'X.......X.......', 'taikao': 'X...............'}, .95, .3); M.canta('trompa', 208, 'G3:4 D4:4 G4:6! r:2', .6, .6, -.4)
    return M


@musica('b_arena', 'Sangue na Areia', 'Arena de Solmira', -14.8)
def _():
    M = Mesa(134, 56 * 4, 'praca', 38); P = ['D', 'D', 'Eb', 'D', 'Gm', 'Cm', 'Eb', 'D']; dr = {'doum': 'X..X..X.X..X....', 'tek': '..x..x..x.x..xx.', 'palma': '....X.......X...', 'taiko': 'X.......X.....x.'}; rf = 'D3:.5! D3:.25 D3:.25 F#3:.5 G3:.5 F#3:.5! Eb3:.5 D3:1 '; rf2 = 'Eb3:.5! Eb3:.25 Eb3:.25 G3:.5 Bb3:.5 A3:.5! G3:.5 Eb3:1 '; rf3 = 'G3:.5! G3:.25 G3:.25 Bb3:.5 D4:.5 C4:.5! Bb3:.5 G3:1 '; rf4 = 'C3:.5! C3:.25 C3:.25 Eb3:.5 G3:.5 F#3:.5! Eb3:.5 C3:1 '
    rr = rf + rf + rf2 + rf + rf3 + rf4 + rf2 + rf; a = 'A4:1.5! Bb4:.5 A4:.5 G4:.5 F#4:1 G4:.5 A4:.5 D5:2! C5:.5 Bb4:.5 Bb4:1.5 A4:.5 G4:1 Bb4:1 A4:3 r:1 D5:1.5! C5:.5 Bb4:.5 A4:.5 G4:1 Eb5:1.5! D5:.5 C5:1 Bb4:.5 A4:.5 Bb4:1 G4:.5 A4:.5 Bb4:.5 A4:.5 G4:.5 Eb4:.5 F#4:3 r:1'
    M.ritmo(0, 16, .5, {'palma': 'X.X.XXX.', 'taikao': 'X.......'}, .95, .4); M.dedilha(oud, 16, rf * 4, .9, .3); M.ritmo(16, 32, .25, dr, .9, .25)
    for i in (32, 64): M.dedilha(oud, i, rr, .7, .25, 0, .7); motor(M, stacc, i, P, 4, ['X0', None, 0, 'X0', None, 0, 'X0', 0], .5, 2, .65, corpo='cello'); M.ritmo(i, i + 32, .25, {**dr, 'pandeiro': 'o.xoo.xoo.xoo.xo'}, .95, .22); M.canta('gaita', i, a, .7, .35, -.1)
    M.canta('violino', 64, a, .6, .35, .25); M.canta('trompa', 64, a, .55, .4, -.25, -1); colcha(M, metais, 64, P, 4, 43, 62, 3, .6, .55, corpo='trombone'); golpes(M, metais, 60, [(0, 'D'), (.75, 'D'), (1.5, 'D'), (2.5, 'Eb'), (3, 'D')], .9, .8)
    B = ['Gm', 'Gm', 'D', 'D', 'Eb', 'Cm', 'D', 'D']; M.canta('trompa', 96, 'G3:2! Bb3:1 D4:1 G4:3! F#4:1 A4:2 F#4:2 D4:4 Bb3:2! Eb4:1 G4:1 G4:2 Eb4:2 F#4:2 A4:2! D4:3 r:1', .85, .45, -.1); M.canta('trompa', 96, 'G3:2! Bb3:1 D4:1 G4:3! F#4:1 A4:2 F#4:2 D4:4 Bb3:2! Eb4:1 G4:1 G4:2 Eb4:2 F#4:2 A4:2! D4:3 r:1', .6, .45, .2, -1); colcha(M, coro, 96, B, 4, 50, 70, 4, .8, .85, vog='a'); motor(M, stacc, 96, B, 4, ['X12', 15, 19, 15, 'X12', 19, 15, 19], .5, 2, .6); M.ritmo(96, 128, .25, {**dr, 'taikao': 'X.......X.......', 'caixa': '....X..x....X.xx'}, 1, .25); M.b('prato', 96, .9)
    M.ritmo(128, 152, .25, {'doum': 'X..x.xX.x.X..xx.', 'tek': '.xo.xo.x.xo.x.xx', 'palma': 'X...X...X.X.X...', 'ka': 'o.oo.oo.o.oo.ooo'}, 1.05, .3); M.ritmo(152, 160, .25, {'taiko': 'X.x.X.x.X.x.XxXx' + 'XxxxXxxxXXXXXXXX'}, .95, .3); M.dedilha(oud, 128, rf * 3 + rf2 + rf * 2, .6, .3, 0, .7); M.b('sobe', 154.6, 1)
    for i in (160, 192): M.canta('gaita', i, a, .6, .35, -.1); M.canta('violino', i, a, .6, .35, .25); M.dedilha(metais, i, a, .7, .4, 0, .9, corpo='trompete'); M.canta('trompa', i, a, .55, .4, -.25, -1); motor(M, stacc, i, P, 4, ['X0', None, 0, 'X0', None, 0, 'X0', 0], .5, 2, .7, corpo='cello'); colcha(M, coro, i, P, 4, 55, 76, 4, .85, .85, vog='a'); colcha(M, metais, i, P, 4, 43, 62, 3, .65, .5, corpo='trombone'); M.ritmo(i, i + 32, .25, {**dr, 'taikao': 'X.......X.......', 'caixa': '....X..x....X.xx', 'pandeiro': 'o.xoo.xoo.xoo.xo'}, 1.05, .25); M.b('prato', i, 1)
    return M


@musica('b_vitoria', 'O Chão se Cala', 'Vinheta de vitória (toca uma vez)', -14.5)
def _():
    M = Mesa(108, 20, 'catedral', 39); M.dedilha(metais, 0, 'D5:.5! D5:.25 D5:.25 F#5:1! E5:.5 F#5:.5 A5:1 Bb5:1 C6:1! D6:3! r:1', .95, .5, 0, .95, corpo='trompete'); M.canta('trompa', 0, 'D4:.5! D4:.25 D4:.25 A4:1! G4:.5 A4:.5 D5:1 D5:1 E5:1 F#5:4', .85, .5, -.2)
    for b, d, c in ((0, 1, 'D'), (1, 1, 'D'), (2, 1, 'G'), (3, 1, 'D/F#'), (4, 1, 'Bb'), (5, 1, 'C'), (6, 6, 'D')): colcha(M, metais, b, [c], d, 43, 62, 3, .8, .6, corpo='trombone'); colcha(M, coro, b, [c], d, 55, 78, 4, .85, .8, vog='a'); colcha(M, cordas, b, [c], d, 50, 78, 4, .7, .6)
    [M.b('timpano', q, .9) for q in (0, .5, .75, 1, 2, 3, 4, 5, 6)]; [M.b('taikao', q, .95) for q in (0, 4, 6)]; M.b('prato', 0, .9); M.b('prato', 6, 1); M.n(harpa, 6, 2, ['D4', 'A4', 'D5', 'F#5', 'A5', 'D6'], .7); M.n(sino, 6, 3, 'D4', .7, .7, .5)
    return M
