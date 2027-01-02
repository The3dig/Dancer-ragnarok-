"""Dez músicas de 02/01. Onde tocam é surpresa: os nomes dos arquivos são neutros de propósito (c_n1 a c_n10). Ver musicas.py.
O fio em comum continua: o TEMA DOS IRMÃOS aparece em pedaços e só vem inteiro nas duas últimas."""
from musicas import *
from musicas3 import motor, golpes
LISTA = {}


def musica(nome, titulo, onde='surpresa', volume=-16.5, **k):
    def d(f): LISTA[nome] = (f, titulo, onde, volume, k); return f
    return d


NOTAS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
def muda(txt, st):
    """a mesma melodia, st semitons acima"""
    return ' '.join(q if q[0] == 'r' else f"{NOTAS[(midi(q.split(':')[0]) + st) % 12]}{(midi(q.split(':')[0]) + st) // 12 - 1}:{q.split(':')[1]}" for q in txt.split())


@musica('c_n1', 'Quem Fica sem Nome', volume=-17)
def _():
    """Lá menor tímido: a flauta começa a frase e para antes de dizer de quem é. Só na volta ela chega em casa (Dó)."""
    M = Mesa(80, 32 * 4, 'salao', 201); t = lambda i: i * 4; I = ['Am', 'Fmaj7', 'Am', 'G']; A = ['Am', 'G/B', 'C', 'F', 'Dm7', 'Am', 'F', 'G']; B = ['F', 'G', 'Em', 'Am', 'F', 'C/E', 'Dm7', 'G']; A2 = ['Am', 'G/B', 'C', 'F', 'Dm7', 'G', 'C', 'C']; O = ['Fmaj7', 'G', 'Am', 'Am']; P = I + A + B + A2 + O
    a = 'E5:1.5 D5:.5 C5:1 A4:1 B4:2 D5:1 r:1 E5:1 G5:1.5! E5:.5 C5:1 A4:3 r:1 F5:1.5 E5:.5 D5:1 C5:1 E5:2 C5:1 r:1 A4:1 C5:1 F5:1.5! E5:.5 D5:3 r:1'; a2 = a[:a.index(' E5:2 C5:1 r:1 A4:1')] + ' D5:1 G5:1.5! F5:.5 D5:1 E5:2 D5:1 C5:1 C5:3 r:1'
    b = 'C5:1 F5:1 A5:1.5! G5:.5 G5:2 D5:2 E5:1 G5:1 B5:1.5! A5:.5 A5:3 r:1 A5:1 G5:.5 F5:.5 C5:2 E5:1.5 G5:.5 C5:2 F5:1.5! E5:.5 D5:1 A4:1 B4:2 D5:1 G5:1'
    arp(M, alaude, 0, P, 4, [0, 2, 3, 4, 2, 3, 5, 3], 45, 74, .5, .85, .3); baixos(M, pizz, t(4), P[4:28], 4, [(0, 1.5, 0), (2, 1, 7)], 2, .5, .7); [M.n(celesta, t(i) + 2.5 + j * .5, .5, n, .32, .6, .7) for i, L in ((1, ('C6', 'E6')), (3, ('D6', 'B5')), (29, ('D6', 'G6')), (31, ('E6', 'C6'))) for j, n in enumerate(L)]
    M.canta('flauta', t(4), a, .78, .5, -.2); colcha(M, cordas, t(8), A[4:], 4, 52, 69, 3, .26, .55); M.canta('violino', t(12), b, .62, .45, .22); M.canta('cello', t(12), 'F3:1 G3:1 A3:1 C4:1 B3:2 G3:2 E3:1 G3:1 B3:2 A3:3 r:1 F3:2 A3:2 G3:2 E3:2 D3:1 F3:1 A3:2 G3:3 r:1', .5, .45, -.25); colcha(M, cordas, t(12), B, 4, 52, 72, 4, .34, .6); arp(M, harpa, t(12), B, 4, [0, 2, 4, 3, 5, 4, 3, 2], 48, 80, .4, .75, .45)
    M.canta('flauta', t(20), a2, .85, .5, -.22); M.canta('violino', t(20), a2, .42, .45, .28, -1); colcha(M, cordas, t(20), A2, 4, 52, 73, 4, .36, .6); colcha(M, coro, t(20), A2, 4, 52, 69, 4, .18, .42, vog='u'); M.ritmo(t(12), t(28), 1, {'doum': 'X..o', 'ka': '..o.'}, .45, .4); M.canta('flauta', t(28), 'E5:2~ C5:2~ D5:3~ r:1', .5, .8, -.2); M.n(tubular, t(4), 5, 'A4', .35, .5, .8); M.n(tubular, t(20), 5, 'A4', .35, .5, .8)
    return M


@musica('c_n2', 'Cinco Juramentos', volume=-16, grave_=1.1, tambor=-12)
def _():
    """Ré dórico de pedra: coro de homens e trompa. Cada frase termina em cinco batidas, uma para cada juramento."""
    M = Mesa(76, 30 * 4, 'catedral', 202); t = lambda i: i * 4; A = ['Dm', 'C', 'Bb', 'F/A', 'Gm', 'Dm/F', 'C', 'Dm']; B = ['F', 'C/E', 'Dm', 'Bb', 'Gm', 'Bb', 'C', 'A']; C = ['Dm', 'Bb', 'C', 'Dm']; P = ['Dm', 'Dm'] + A + A + B + C
    a = 'D4:1.5 E4:.5 F4:1 A4:1 G4:1.5 F4:.5 E4:2 D4:1 F4:1 Bb4:1.5! A4:.5 A4:3 r:1 G4:1.5 A4:.5 Bb4:1 D5:1! A4:2 F4:2 E4:1 G4:1 C5:1 G4:1 A4:3 r:1'; b = 'A4:1 C5:1 F5:1.5! E5:.5 E5:2 C5:2 D5:1 F5:1 A5:1.5! G5:.5 F5:3 r:1 D5:1.5 C5:.5 Bb4:1 G4:1 D5:2 F5:2 E5:1.5! F5:.5 G5:1 E5:1 C#5:3 r:1'
    cinco = lambda b0, v: [(M.b('timpano', b0 + q * .5, v * (.7 + .08 * q), .9), M.b('taiko', b0 + q * .5, v * (.6 + .08 * q), .7)) for q in range(5)]
    bordao(M, 0, P, 4, 'D2', .5, .8, .25, 480); M.ritmo(0, t(30), 4, {'taikao': 'X'}, .65, .5); [cinco(t(i) + 1.5, v) for i, v in ((1, .5), (9, .7), (17, .9), (25, .8), (29, 1))]
    M.canta('trompa', t(2), a, .8, .6, -.2); colcha(M, coro, t(2), A, 4, 45, 62, 4, .42, .75, vog='o'); baixos(M, cordas, t(2), A, 4, [(0, 4, 0)], 2, .45, .7, .25, corpo='cello')
    M.canta('trompa', t(10), a, .8, .55, -.25); M.canta('violino', t(10), a, .5, .5, .25, 1); M.canta('cello', t(10), 'D3:2 A3:2 C3:2 G3:2 Bb2:2 F3:2 A2:3 r:1 G2:2 D3:2 F3:2 D3:2 C3:2 G3:2 D3:3 r:1', .5, .45, .1); colcha(M, coro, t(10), A, 4, 48, 67, 4, .55, .75, vog='o'); colcha(M, cordas, t(10), A, 4, 50, 70, 4, .4, .6); motor(M, stacc, t(10), A, 4, ['X0', None, 7, 0, 12, None, 7, 0], .5, 2, .42, .9, corpo='cello')
    M.canta('violino', t(18), b, .68, .5, .2); M.canta('trompa', t(18), b, .45, .6, -.25, -1); colcha(M, cordas, t(18), B, 4, 53, 74, 4, .46, .65); colcha(M, coro, t(18), B, 4, 50, 72, 4, .55, .8, vog='a'); motor(M, stacc, t(18), B, 4, ['X0', 7, 12, 7, 0, 7, 12, 7], .5, 2, .48, corpo='cello'); M.b('prato', t(18), .7); M.b('gongo', t(18), .6); M.ritmo(t(18), t(26), .5, {'taiko': 'X..x..x.'}, .6, .5)
    M.canta('trompa', t(26), 'D4:1 F4:1 A4:2! Bb4:1.5 A4:.5 F4:2 G4:1 E4:1 C5:2! A4:4', .7, .7, -.1); colcha(M, coro, t(26), C, 4, 45, 65, 4, .5, .8, vog='o'); colcha(M, metais, t(26), C, 4, 41, 58, 3, .4, .6, corpo='trombone')
    for i in (0, 2, 10, 18, 26): M.n(tubular, t(i), 5, 'D4', .42, .6, .75)
    return M


@musica('c_n3', 'Roda de Fogueira', volume=-16.3)
def _():
    """Sol dórico em seis por oito: alguém bate palma, outro traz o alaúde, e quando vê a vila inteira está na roda."""
    C = 6; M = Mesa(214, 56 * C, 'praca', 203); t = lambda i: i * C; A = ['Gm', 'F', 'Gm', 'C', 'Gm', 'Bb', 'F', 'Gm']; B = ['Bb', 'F', 'Cm', 'Gm', 'Eb', 'Bb', 'F', 'D']; P = ['Gm', 'F', 'Gm', 'F'] + A + A + B + A + B + A + ['Gm', 'F', 'Gm', 'Gm']
    a = 'G4:2! A4:1 Bb4:2 D5:1 C5:2 A4:1 F4:3 G4:2 A4:1 Bb4:1 A4:1 G4:1 C5:2! Bb4:1 G4:2 r:1 D5:2! Eb5:1 D5:2 Bb4:1 D5:2 F5:1 D5:2 Bb4:1 C5:1 Bb4:1 A4:1 F4:2 A4:1 G4:5 r:1'; b = 'F5:2! D5:1 Bb4:2 D5:1 C5:2 F5:1 A5:3! G5:2 Eb5:1 C5:2 Eb5:1 D5:3 Bb4:2 r:1 G5:2! Eb5:1 Bb4:2 Eb5:1 F5:2 D5:1 Bb4:3 A4:1 C5:1 F5:1 A5:2! G5:1 F#5:5 r:1'
    arp(M, alaude, 0, P, C, [0, 3, 2, 4, 3, 2], 43, 70, .6, .95, .2, cel=1); baixos(M, pizz, t(12), P[12:], C, [(0, 2, 0), (3, 2, 7)], 2, .65, .85); M.ritmo(0, t(56), 1, {'palma': '...x..' + '...x.o'}, .55, .3); M.ritmo(t(4), t(56), 1, {'pandeiro': 'x.oxoo', 'doum': 'X....x'}, .55); M.ritmo(t(20), t(52), 1, {'taiko': 'X..x..', 'tek': '..x..x'}, .55)
    M.canta('gaita', t(4), a, .6, .4, -.15); M.canta('violino', t(12), a, .62, .38, .25); M.canta('gaita', t(12), a, .4, .4, -.25); M.canta('violino', t(20), b, .66, .4, .22); M.canta('flauta', t(20), b, .45, .4, -.25, 1); colcha(M, cordas, t(20), B, C, 50, 70, 4, .34, .5)
    M.canta('clarineta', t(28), a, .62, .4, -.2); M.dedilha(salterio, t(28), a, .32, .4, 1); M.canta('cello', t(28), 'G3:3 D3:3 F3:3 C3:3 G3:3 Bb3:3 C4:3 G3:3 G3:3 D3:3 Bb3:3 F3:3 F3:3 C3:3 G3:5 r:1', .45, .4, .25)
    M.canta('violino', t(36), b, .66, .4, .25); M.canta('gaita', t(36), b, .42, .4, -.2); M.canta('trompa', t(36), 'D4:6 C4:6 Eb4:6 D4:6 Eb4:6 D4:6 C4:6 A3:5 r:1', .42, .5, 0); colcha(M, cordas, t(36), B, C, 50, 74, 4, .42, .55); colcha(M, coro, t(36), B, C, 50, 69, 4, .36, .55, vog='a')
    M.canta('violino', t(44), a, .62, .4, .25, 1); M.canta('gaita', t(44), a, .5, .4, -.2); M.canta('flauta', t(44), a, .42, .4, -.3, 1); colcha(M, cordas, t(44), A, C, 50, 72, 4, .42, .55); M.b('prato', t(20), .5); M.b('prato', t(36), .6); M.b('prato', t(44), .6)
    return M


@musica('c_n4', 'Três Luas na Água', volume=-17, movimento=-8)
def _():
    """Barcarola em Si menor: o barco balança em seis por oito e três notas (Dó#, Ré, Fá#) sobem juntas, uma para cada lua."""
    C = 6; M = Mesa(150, 40 * C, 'vazio', 204); t = lambda i: i * C; A = ['Bm9', 'Gmaj7', 'D', 'A', 'Em7', 'Bm', 'Gmaj7', 'F#7sus4']; A2 = A[:7] + ['F#7']; B = ['D', 'A/C#', 'Bm', 'F#m', 'G', 'D/F#', 'Em7', 'A']; P = ['Bm9', 'Gmaj7'] * 2 + A + A2 + B + B[:4] + ['G', 'Em7', 'Gmaj7', 'F#7sus4'] + ['Bm9', 'Gmaj7'] * 2
    a = 'F#5:3 D5:2 C#5:1 B4:5 r:1 A4:2 D5:1 F#5:3! E5:5 r:1 G5:3! F#5:2 E5:1 D5:3 F#5:2 r:1 B4:2 D5:1 G5:2 F#5:1 E5:3 C#5:2 r:1'; a2 = a[:a.rindex(' E5:3 C#5:2')] + ' E5:2 C#5:1 A#4:2 r:1'
    b = 'A5:3! F#5:2 D5:1 E5:3 C#5:3 D5:2 F#5:1 B5:3! A5:3 F#5:2 r:1 B4:2 D5:1 G5:3 F#5:3 D5:3 E5:2 G5:1 B5:2! A5:1 E5:5 r:1'; b2 = 'A5:3! F#5:2 D5:1 E5:3 C#5:3 D5:2 F#5:1 B5:3! A5:3 F#5:2 r:1 D5:2 G5:1 B5:3! B5:2 G5:1 E5:3 D5:2 F#5:1 G5:2 F#5:1 E5:3 C#5:2 r:1'
    arp(M, harpa, 0, P, C, [0, 2, 4, 5, 4, 2], 42, 81, .5, .95, .5, cel=1); bordao(M, 0, P, C, 'B1', .45, .75, .3, 460); baixos(M, pizz, t(12), P[12:36], C, [(0, 3, 0), (4, 2, 7)], 2, .45, .7)
    for i in (0, 2, 12, 20, 28, 36):   # as três luas
        [M.n(vidro, t(i) + 1 + q, 6 - q, n, .42, .75, .8) for q, n in enumerate(('C#6', 'D6', 'F#6'))]
    M.canta('flauta', t(4), a, .76, .6, -.22); M.canta('voz', t(12), a2, .72, .75, .08); colcha(M, cordas, t(12), A2, C, 52, 73, 4, .3, .6); M.canta('flauta', t(14), 'r:6 C#6:5~ r:1 r:12 D6:5~ r:1', .32, .75, -.3)
    M.canta('violino', t(20), b, .66, .55, .22); M.canta('cello', t(20), 'D3:6 C#3:6 B2:6 F#3:6 G3:6 F#3:6 E3:6 A2:5 r:1', .48, .5, -.25); colcha(M, cordas, t(20), B, C, 52, 74, 4, .4, .65); arp(M, celesta, t(20), B, C, [None, None, 4, None, 5, None], 64, 91, .34, .6, .6, cel=1)
    M.canta('violino', t(28), b2, .82, .52, .25); M.canta('voz', t(28), b2, .5, .75, -.05); M.canta('trompa', t(28), 'F#4:6 E4:6 D4:6 C#4:6 D4:6 E4:6 D4:6 C#4:5 r:1', .42, .65, -.25); colcha(M, coro, t(28), P[28:36], C, 50, 71, 4, .28, .48, vog='u'); colcha(M, cordas, t(28), P[28:36], C, 52, 76, 4, .42, .65); M.ritmo(t(12), t(36), C, {'taikao': 'o'}, .5, .6); M.ritmo(0, t(40), 1, {'gota': '....o.......o.....'}, .4, .8)
    for i in range(3, 40, 7): M.n(tubular, t(i) + 4, 5, 'F#4', .28, .45, .85)     # a boia, que nunca bate no tempo
    return M


@musica('c_n5', 'Alicerce', volume=-16.8, grave_=1.1)
def _():
    """Passacalha: o baixo desce sempre os mesmos oito degraus (Mi, Ré#, Ré, Dó#, Dó, Si, Lá, Si) e cada volta constrói mais um andar em cima."""
    M = Mesa(67, 26 * 4, 'catedral', 205); t = lambda i: i * 4; G = ['Em', 'B/D#', 'G/D', 'A/C#', 'C', 'Em/B', 'Am', 'B7']; P = ['Em', 'B7'] + G * 3
    a = 'E4:2 G4:1 F#4:1 F#4:3 D#4:1 D4:1 G4:1 B4:1.5! A4:.5 A4:3 r:1 G4:2 E4:1 C4:1 B3:2 E4:1 G4:1 C5:1.5! B4:.5 A4:1 E4:1 D#4:3 r:1'; b = 'B4:1 E5:1 G5:1.5! F#5:.5 F#5:2 B4:2 D5:1 B4:1 G4:1 D5:1 C#5:2 E5:1 A5:1! G5:1.5 F#5:.5 E5:1 C5:1 B4:2 E5:1 G5:1 C6:1.5! B5:.5 A5:1 E5:1 F#5:3 r:1'
    c = 'E5:1 F#5:1 G5:1 B5:1! A5:1.5 F#5:.5 D#5:2 D5:1 G5:1 B5:1 D6:1! C#6:3 r:1 C6:1.5! B5:.5 G5:1 E5:1 G5:2 B5:2 A5:1 C6:1 E6:1.5! C6:.5 D#6:3 r:1'
    baixos(M, cordas, t(2), G * 3, 4, [(0, 4, 0)], 2, .52, .9, .3, corpo='cello'); baixos(M, pizz, t(2), G * 3, 4, [(0, 1, 0), (2, 1, 0)], 1, .5, .8); [M.n(sino, t(i), 8, 'B2', v, .7, .9) for i, v in ((0, .6), (10, .55), (18, .7))]; M.ritmo(0, t(26), 1, {'relogio': 'x.o.'}, .5, .6)
    arp(M, piano, t(1), P[1:10], 4, [0, None, 3, 4, None, 5, 4, None], 47, 76, .36, .85, .5, dur=1.5); M.canta('cello', t(2), a, .82, .5, .05)
    M.dedilha(caixinha, t(10), b, .85, .6, 1, .6); M.canta('violino', t(10), b, .7, .5, .22); colcha(M, cordas, t(10), G, 4, 52, 72, 4, .34, .65); arp(M, harpa, t(10), G, 4, [0, 2, 3, 5, 4, 3, 2, 3], 47, 79, .32, .5, .5); M.canta('cello', t(14), 'G3:2 C4:2 B3:3 r:1 E3:2 C4:2 B3:3 r:1', .42, .5, -.25)
    M.canta('violino', t(18), c, .7, .5, .22); M.canta('trompa', t(18), a, .62, .6, -.25); colcha(M, coro, t(18), G, 4, 50, 73, 4, .58, .85, vog='a'); colcha(M, cordas, t(18), G, 4, 53, 76, 4, .48, .65); motor(M, stacc, t(18), G, 4, ['X0', 7, 12, 7, 0, 7, 12, 7], .5, 2, .42, .8, corpo='cello'); M.ritmo(t(18), t(25), 1, {'timpano': 'X..x', 'taikao': 'X...'}, .65, .5); M.b('prato', t(18), .8); M.b('gongo', t(18), .7); M.b('sobe', t(18) - 2.6, .8)
    return M


@musica('c_n6', 'Seis Portas', volume=-16.2, tambor=-13)
def _():
    """A mesma frase passa por seis tons (Dó, Ré, Mi, Fá#, Lá bemol, Si bemol), sempre um degrau acima; depois da sexta porta, está em casa de novo."""
    M = Mesa(92, 36 * 4, 'catedral', 206); t = lambda i: i * 4
    K = [['C', 'G/B', 'Am', 'F', 'Dm7', 'A7'], ['D', 'A/C#', 'Bm', 'G', 'Em7', 'B7'], ['E', 'B/D#', 'C#m', 'A', 'F#m7', 'C#7'], ['F#', 'C#/F', 'D#m', 'B', 'G#m7', 'D#7'], ['Ab', 'Eb/G', 'Fm', 'Db', 'Bbm7', 'F7'], ['Bb', 'F/A', 'Gm', 'Eb', 'Cm7', 'G7']]; P = sum(K, [])
    f = 'G4:1 C5:1 E5:1.5! D5:.5 D5:2 B4:1 G4:1 C5:1 E5:1 A5:1.5! G5:.5 F5:2 A4:1 C5:1 D5:1.5 E5:.5 F5:1 D5:1 C#5:2 E5:1 A4:1'; g = 'E4:4 D4:4 E4:2 C4:2 C4:4 A3:2 D4:2 C#4:3 r:1'
    baixos(M, cordas, 0, P, 4, [(0, 4, 0)], 2, .45, .75, .25, corpo='cello'); arp(M, harpa, 0, P, 4, [0, 2, 3, 4, 5, 4, 3, 2], 45, 80, .46, .8, .4)
    for i in range(6): M.n(tubular, t(6 * i), 5, baixo(K[i][0], 4) - 5, .5, .6, .7); M.b('prato', t(6 * i), .3 + .08 * i, .8)
    M.canta('flauta', t(0), f, .78, .45, -.2); colcha(M, cordas, t(2), K[0][2:], 4, 52, 70, 3, .26, .5)
    M.canta('violino', t(6), muda(f, 2), .66, .42, .22); colcha(M, cordas, t(6), K[1], 4, 52, 72, 4, .34, .55); M.canta('cello', t(6), muda(g, 2), .45, .42, -.25)
    M.canta('trompa', t(12), muda(f, 4), .66, .55, -.2, -1); M.canta('violino', t(12), muda(f, 4), .55, .42, .25); colcha(M, cordas, t(12), K[2], 4, 52, 73, 4, .42, .58); M.ritmo(t(12), t(18), 1, {'timpano': 'X..x'}, .5, .4)
    M.canta('cello', t(18), muda(f, 6), .95, .5, .05, -1); colcha(M, coro, t(18), K[3], 4, 50, 70, 4, .26, .45, vog='u'); arp(M, celesta, t(18), K[3], 4, [None, 4, None, 5, None, 6, None, 5], 61, 92, .34, .6, .55); M.ritmo(t(18), t(24), 2, {'taikao': 'x.'}, .4, .5)
    M.canta('oboe', t(24), muda(f, 8), .56, .45, .15, -1); M.canta('clarineta', t(24), muda(g, 8), .5, .45, -.25); colcha(M, cordas, t(24), K[4], 4, 52, 72, 4, .4, .6); motor(M, stacc, t(24), K[4], 4, ['X0', 7, 12, 7, 0, 7, 12, 7], .5, 2, .4, .85, corpo='cello'); M.ritmo(t(24), t(30), .5, {'caixa': '....o...' + '....o.oo', 'taiko': 'x.......'}, .5, .35)
    M.canta('trompa', t(30), muda(f, 10), .82, .55, -.2, -1); M.dedilha(metais, t(30), muda(f, 10), .36, .45, -1, .75, corpo='trompete'); M.canta('violino', t(30), muda(f, 10), .6, .45, .28); colcha(M, coro, t(30), K[5], 4, 53, 75, 4, .6, .8, vog='a'); colcha(M, cordas, t(30), K[5], 4, 53, 76, 4, .48, .6); motor(M, stacc, t(30), K[5], 4, ['X0', 7, 12, 7, 0, 7, 12, 7], .5, 2, .5, corpo='cello'); M.ritmo(t(30), t(36), .5, {'taiko': 'X..x..x.', 'caixa': '....x...' + '....x.oo'}, .7, .4); M.b('sobe', t(30) - 3.6, .8)
    return M


@musica('c_n7', 'O Primeiro Dia', volume=-17, movimento=-8.5)
def _():
    """Mi bemol lídio: tudo brilha e nada tem peso ainda. Vidro, celesta e um coro que só sabe uma vogal."""
    C = 3; M = Mesa(84, 44 * C, 'vazio', 207); t = lambda i: i * C; I = ['Ebmaj7', 'F/Eb'] * 2; A = ['Ebmaj7', 'F/Eb', 'Gm', 'Dm', 'Ebmaj7', 'Bb/D', 'Cm7', 'F']; B = ['Gm', 'Ebmaj7', 'Bb', 'F', 'Gm', 'Eb', 'Cm7', 'F7sus4']; P = I + A + A + B + A + B
    a = 'G4:1 Bb4:1 D5:1 C5:2 A4:1 Bb4:1 D5:1 G5:1! F5:3 G5:1.5! F5:.5 D5:1 D5:2 Bb4:1 C5:1 Eb5:1 G5:1 A5:2! r:1'; b = 'D5:1 G5:1 Bb5:1! Bb5:1 A5:.5 G5:.5 D5:1 F5:2 D5:1 C5:3 Bb4:1 D5:1 G5:1 G5:1.5! F5:.5 Eb5:1 Eb5:1 D5:.5 C5:.5 G5:1 F5:2 r:1'
    arp(M, vidro, 0, P, C, [3, None, 5, None, 4, None], 63, 91, .36, .75, .75, dur=2); arp(M, harpa, t(4), P[4:], C, [0, 2, 3, 5, 4, 3], 43, 82, .46, .85, .5); bordao(M, 0, P, C, 'Eb2', .42, .7, .35, 620); arp(M, celesta, t(12), P[12:28], C, [None, 5, None, 6, None, 4], 65, 94, .34, .6, .6)
    M.canta('flauta', t(4), a, .74, .65, -.2); M.canta('flauta', t(12), a, .75, .6, -.25); M.canta('violino', t(12), a, .55, .5, .25); colcha(M, coro, t(12), A, C, 55, 74, 4, .22, .42, vog='u'); M.canta('voz', t(20), b, .72, .75, .05); colcha(M, cordas, t(20), B, C, 53, 75, 4, .38, .65); M.canta('cello', t(20), 'G3:3 G3:3 F3:3 A3:3 G3:3 Eb3:3 C3:3 F3:2 r:1', .45, .5, -.25)
    M.dedilha(piano, t(28), a, .8, .5, 0, .5); M.canta('clarineta', t(28), 'Bb3:3 A3:3 G3:3 A3:3 Bb3:3 F4:3 Eb4:3 C4:2 r:1', .45, .6, .25); colcha(M, cordas, t(28), A, C, 53, 72, 4, .26, .6); M.canta('violino', t(36), b, .64, .55, .25); M.canta('trompa', t(36), b, .42, .65, -.25, -1); colcha(M, coro, t(36), B, C, 53, 77, 4, .5, .85, vog='a'); colcha(M, cordas, t(36), B, C, 53, 77, 4, .44, .65); baixos(M, cordas, t(20), B + A + B, C, [(0, 3, 0)], 2, .4, .7, .3, corpo='cello')
    M.b('prato', t(36), .5); M.b('sobe', t(36) - 3.3, .6); M.ritmo(t(36), t(43), C, {'taikao': 'x'}, .5, .6); [M.n(tubular, t(i), 5, n, .34, .55, .85) for i, n in ((0, 'Eb5'), (12, 'Eb5'), (20, 'D5'), (36, 'D5'))]
    return M


@musica('c_n8', 'Uma Casa de Cada Vez', volume=-16.5)
def _():
    """Dó maior de obra: começa um martelo sozinho, e a cada oito compassos chega mais gente para ajudar. O Fá menor no meio é a saudade de quem ficou para trás."""
    M = Mesa(104, 40 * 4, 'praca', 208); t = lambda i: i * 4; A = ['C', 'Em', 'F', 'C', 'Am', 'Dm7', 'F', 'G']; A2 = ['C', 'Em', 'F', 'Fm', 'C/E', 'Dm7', 'G', 'C']; P = ['C', 'F', 'C', 'G'] + A + A2 + A + A2 + ['F', 'G', 'C', 'C']
    a = 'E4:1 G4:.5 C5:.5 B4:1 G4:1 B4:1.5 A4:.5 G4:2 A4:1 C5:.5 F5:.5! E5:1 C5:1 G4:3 r:1 A4:1 C5:1 E5:1.5 D5:.5 D5:1 F5:1! A4:2 C5:1 A4:.5 C5:.5 F5:1 E5:1 D5:3 r:1'; b = 'E5:1 G5:.5! E5:.5 C5:1 G4:1 B4:1.5 E5:.5 G5:2 A5:1! F5:.5 E5:.5 C5:1 A4:1 Ab4:1 C5:1 F5:2 E5:1 C5:1 G4:1 C5:1 D5:1.5 E5:.5 F5:1 A5:1! G5:1 F5:.5 E5:.5 D5:1 B4:1 C5:3 r:1'
    arp(M, marimba, 0, P, 4, [0, 2, 3, 2, 4, 3, 2, 3], 48, 76, .55, .9, .2); M.ritmo(0, t(38), 1, {'bigorna': 'x...' + 'x.o.'}, .32, .4); baixos(M, pizz, t(4), P[4:], 4, [(0, 1, 0), (1.5, .5, 12), (2, 1, 7), (3.5, .5, 7)], 2, .62, .85)
    M.canta('clarineta', t(4), a, .74, .35, -.2); M.ritmo(t(4), t(38), .5, {'ka': 'x.o.x.oo'}, .4); M.canta('clarineta', t(12), b, .6, .35, -.22); M.canta('violino', t(12), b, .58, .38, .25); M.ritmo(t(12), t(38), .5, {'palma': '....x...', 'doum': 'X..x..x.'}, .55); arp(M, alaude, t(12), P[12:36], 4, [0, 3, 2, 4, 0, 3, 2, 4], 45, 70, .42, .7, .2)
    M.canta('trompa', t(20), a, .7, .48, -.15); M.canta('flauta', t(20), a, .5, .4, -.3, 1); M.canta('cello', t(20), 'C3:2 G3:2 E3:2 B3:2 F3:2 A3:2 G3:3 r:1 A3:2 E3:2 D3:2 F3:2 F3:2 C4:2 B3:3 r:1', .48, .4, .25); colcha(M, cordas, t(20), A, 4, 52, 72, 4, .38, .55); M.ritmo(t(20), t(38), .5, {'pandeiro': 'x.oox.oo', 'taiko': 'x..x....'}, .5)
    M.canta('violino', t(28), b, .64, .4, .25); M.canta('flauta', t(28), b, .42, .4, -.3, 1); M.canta('trompa', t(28), 'C4:4 B3:4 A3:4 Ab3:4 G3:4 A3:4 B3:4 C4:3 r:1', .5, .5, -.1); colcha(M, cordas, t(28), A2, 4, 52, 75, 4, .46, .6); colcha(M, coro, t(28), A2, 4, 52, 72, 4, .42, .6, vog='a'); M.b('prato', t(28), .6); M.b('sobe', t(28) - 4, .6); [M.n(celesta, t(i) + 2 + j * .5, .5, n, .34, .6, .5) for i in (1, 3, 11, 19, 37) for j, n in enumerate(('G5', 'C6', 'E6'))]
    return M


@musica('c_n9', 'O Portão Aberto', volume=-16)
def _():
    """Lá maior de fim de tarde. Aqui o Tema dos Irmãos vem inteiro, sem pressa e sem buraco: primeiro o oboé, depois a cidade toda."""
    M = Mesa(92, 36 * 4, 'salao', 209); t = lambda i: i * 4; A = ['A', 'E/G#', 'F#m', 'C#m', 'D', 'A/C#', 'Bm7', 'E']; A2 = A[:6] + ['E7', 'A']; B = ['F#m', 'D', 'A', 'E', 'F#m', 'D', 'Bm7', 'E7']; P = ['A', 'D', 'A', 'E'] + A + A2 + B + A2
    a = 'A4:1 B4:1 C#5:1 E5:1! D5:2 C#5:1 B4:1 A4:1 B4:1 C#5:1 F#5:1! E5:3 r:1 F#5:1.5! E5:.5 D5:1 F#5:1 E5:1.5 D5:.5 C#5:1 A4:1 B4:1 D5:1 F#5:1.5! A5:.5 G#5:2 E5:1 r:1'; a2 = a[:a.rindex(' E5:1.5 D5:.5')] + ' A5:1.5! G#5:.5 E5:1 C#5:1 D5:1 B4:.5 C#5:.5 D5:1 G#4:1 A4:3 r:1'
    b = 'C#5:1 F#5:1 A5:1.5! G#5:.5 F#5:2 D5:2 E5:1 A5:1 C#6:1.5! B5:.5 B5:3 r:1 A5:1.5! G#5:.5 F#5:1 C#5:1 D5:1 F#5:1 A5:2 B5:1.5! A5:.5 F#5:1 D5:1 E5:2 G#5:1 r:1'
    arp(M, harpa, 0, P, 4, [0, 2, 3, 4, 5, 4, 3, 2], 45, 81, .5, .9, .38); baixos(M, pizz, t(4), P[4:], 4, [(0, 1.5, 0), (2, 1, 7), (3, 1, 12)], 2, .55, .8); M.canta('oboe', t(4), a, .62, .45, -.12); colcha(M, cordas, t(8), A[4:], 4, 52, 70, 3, .26, .5)
    M.canta('violino', t(12), a2, .68, .42, .22); M.canta('cello', t(12), 'C#3:4 B2:4 A2:2 F#3:2 E3:3 r:1 D3:2 A3:2 E3:2 C#3:2 B2:2 E3:2 A2:3 r:1', .48, .42, -.25); colcha(M, cordas, t(12), A2, 4, 52, 73, 4, .38, .55); M.ritmo(t(12), t(36), .5, {'doum': 'X..x..x.', 'pandeiro': '..o...oo'}, .42)
    M.canta('trompa', t(20), b, .62, .52, -.2, -1); M.canta('violino', t(20), b, .6, .42, .25); colcha(M, cordas, t(20), B, 4, 53, 75, 4, .44, .58); colcha(M, coro, t(20), B, 4, 52, 71, 4, .36, .65, vog='u'); arp(M, celesta, t(20), B, 4, [None, None, 4, None, None, 5, None, 6], 64, 93, .34, .6, .5)
    M.canta('trompa', t(28), a2, .9, .5, -.2); M.dedilha(metais, t(28), a2, .36, .42, 0, .7, corpo='trompete'); M.canta('violino', t(28), a2, .7, .42, .28, 1); M.canta('oboe', t(28), a2, .36, .42, -.1, 1); colcha(M, coro, t(28), A2, 4, 53, 76, 4, .4, .5, vog='a'); colcha(M, cordas, t(28), A2, 4, 53, 78, 4, .48, .6); M.ritmo(t(28), t(35), .5, {'taiko': 'X..x..x.', 'timpano': 'X.......'}, .6, .4); M.b('prato', t(28), .8); M.b('sobe', t(28) - 3.6, .8); [M.n(tubular, t(i), 5, n, .42, .55, .7) for i, n in ((4, 'E4'), (12, 'E4'), (20, 'F#4'), (28, 'E4'), (30, 'C#5'), (32, 'A4'))]
    return M


@musica('c_n10', 'A Luz que Ficou Acesa', volume=-16.5, ar=2.4)
def _():
    """Si bemol menor de madrugada: um piano, uma voz e uma lareira azul. No fim o Tema dos Irmãos chega em Ré bemol maior, e a porta se abre."""
    M = Mesa(66, 26 * 4, 'vazio', 210); t = lambda i: i * 4; A = ['Bbm', 'Gbmaj7', 'Db', 'Ab/C', 'Ebm7', 'Bbm/Db', 'Gbmaj7', 'Ab']; B = ['Gb', 'Ab', 'Fm7', 'Bbm', 'Gb', 'Db/F', 'Ebm7', 'Ab7']; F = ['Db', 'Ab/C', 'Bbm', 'Fm7', 'Ebm7', 'Ab7', 'Db', 'Db']; P = ['Bbm', 'Gbmaj7'] + A + B + F
    a = 'F5:1.5 Eb5:.5 Db5:1 Bb4:1 Bb4:2 Db5:1 F5:1 Ab5:1.5! F5:.5 Db5:1 Ab4:1 C5:3 r:1 Db5:1 Eb5:1 Gb5:1.5! F5:.5 F5:2 Db5:2 Bb4:1 Db5:1 F5:1.5 Eb5:.5 Eb5:3 r:1'; b = 'Db5:1 Gb5:1 Bb5:1.5! Ab5:.5 Ab5:2 C5:1 Eb5:1 F5:1 Ab5:1 C6:1.5! Ab5:.5 Bb5:3 r:1 Bb5:1.5! Ab5:.5 Gb5:1 Db5:1 F5:2 Ab4:1 Db5:1 Eb5:1 Gb5:1 Bb5:1.5! Gb5:.5 Ab5:2 C5:1 Eb5:1'
    f = 'Db5:1 Eb5:1 F5:1 Ab5:1! Gb5:1.5 F5:.5 Eb5:2 Db5:1 Eb5:1 F5:1 Bb5:1! Ab5:3 r:1 Gb5:1.5! F5:.5 Eb5:1 Db5:1 C5:1 Eb5:1 Ab5:1.5! Gb5:.5 F5:1.5 Eb5:.5 Db5:2 Db5:3 r:1'
    arp(M, piano, 0, P[:18], 4, [0, 2, 3, 4, 5, 4, 3, 2], 42, 73, .36, .9, .45, dur=1.2); arp(M, vidro, 0, P, 4, [None, None, 5, None, None, None, 6, None], 66, 92, .3, .6, .8, dur=1.2); M.canta('voz', t(2), a, .82, .75, .05, 0, .68); colcha(M, cordas, t(6), A[4:], 4, 51, 70, 4, .26, .6)
    M.canta('violino', t(10), b, .68, .5, .22); M.canta('cello', t(10), 'Gb3:2 Db3:2 Ab3:2 Eb3:2 F3:2 C4:2 Bb3:3 r:1 Gb3:2 Bb3:2 F3:2 Ab3:2 Eb3:2 Bb3:2 C4:3 r:1', .5, .48, -.25); colcha(M, cordas, t(10), B, 4, 51, 74, 4, .4, .65); colcha(M, coro, t(14), B[4:], 4, 51, 70, 4, .4, .8, vog='u'); arp(M, harpa, t(10), B, 4, [0, 2, 4, 3, 5, 4, 3, 2], 46, 79, .4, .8, .5); baixos(M, cordas, t(10), B + F, 4, [(0, 4, 0)], 2, .42, .75, .3, corpo='cello')
    M.canta('trompa', t(18), f, .76, .6, -.22); M.canta('violino', t(18), f, .56, .5, .28, 1); M.canta('voz', t(18), f, .5, .8, 0); colcha(M, coro, t(18), F, 4, 53, 75, 4, .5, .7, vog='a'); colcha(M, cordas, t(18), F, 4, 53, 77, 4, .48, .68); arp(M, harpa, t(18), F, 4, [0, 2, 3, 5, 4, 5, 3, 2], 44, 81, .5, .85, .45); M.ritmo(t(18), t(24), 1, {'timpano': 'X..o', 'taikao': 'X...'}, .6, .5); M.b('prato', t(18), .75); M.b('gongo', t(18), .55); M.b('sobe', t(18) - 2.6, .8); M.dedilha(celesta, t(24), 'F5:1 Ab5:1 Db6:2 Ab5:1 F5:1 Db5:1 r:1', .5, .7, 0, .45)
    for i in (0, 10, 18): M.n(tubular, t(i), 5, 'Db5' if i == 18 else 'Bb4', .36, .55, .85)
    return M
