"""O Limiar e os lugares que ainda tocavam a trilha antiga (24/12). O Rone: "deixa uma música top pro limiar... vamos criar
identidade, cada cidade ter sua música, os mapas e assim por diante". Ver musicas.py."""
from musicas import *
from musicas3 import motor, golpes
LISTA = {}


def musica(nome, titulo, onde, volume=-16.5, **k):
    def d(f): LISTA[nome] = (f, titulo, onde, volume, k); return f
    return d


@musica('m_limiar', 'Onze Portas', 'Limiar', -16, ar=3.4, grave_=1.0, movimento=-8, tambor=-11, fundo=-12)
def _():
    """Onze portas, onze pulsos por compasso (3+3+3+2): a rosa dos ventos girando. O Tema dos Irmãos cabe inteiro nesse passo
    (1-2-3-5 em 3, 3, 3, 2) e, no alto, a música sobe três semitons, como quem atravessa uma das portas."""
    C = 11; n = 48; M = Mesa(238, n * C, 'catedral', 77)
    I = ['F#madd9', 'F#madd9', 'Dmaj7', 'E/F#']; A = ['F#madd9', 'E/G#', 'Dmaj7', 'A/C#', 'A', 'Dadd9', 'Bm7', 'C#7sus4']; A2 = A[:7] + ['C#7']
    B = ['D', 'E', 'F#m', 'C#m', 'D', 'Bm7', 'G#m7b5', 'C#7']; T1 = ['F#m', 'E/G#', 'Dmaj7', 'A/C#', 'Bm', 'F#m/A', 'G', 'C#7']; T2 = ['Am', 'G/B', 'Fmaj7', 'C/E', 'Dm', 'Am/C', 'Bb', 'C#7']; V = ['F#m9', 'Gadd9', 'F#m9', 'Gadd9']
    #        0-3 abre · 4-11 voz · 12-19 cordas · 20-27 todos · 28-35 todos, uma terça acima · 36-39 o Vazio · 40-47 a voz volta
    P = I + A + B + T1 + T2 + V + A2; pt = lambda i: i * C
    a = 'F#4:3 G#4:3 A4:3 C#5:2! B4:5 A4:4 G#4:2 F#4:3 G#4:3 A4:3 D5:2! C#5:9 r:2 A4:3 B4:3 C#5:3 E5:2! F#5:6! E5:3 C#5:2 B4:3 C#5:3 D5:3 F#5:2 G#4:6 F#4:3 r:2'
    a2 = a.replace('G#4:6 F#4:3 r:2', 'G#4:6 F4:3 r:2')
    b = 'F#5:4! E5:2 D5:3 A4:2 B4:3 E5:3 G#5:5 C#5:4 B4:2 A4:3 F#4:2 G#4:6 E4:3 r:2 F#5:4! G#5:2 A5:3 F#5:2 D5:3 F#5:3 B5:5! G#5:4 F#5:2 D5:3 B4:2 C#5:3 F5:3 G#5:5!'
    t1 = 'F#4:3! G#4:3 A4:3 C#5:2 B4:5 A4:4 G#4:2 F#4:3! G#4:3 A4:3 D5:2 C#5:9 r:2 D5:3! C#5:3 D5:3 F#5:2 E5:5 C#5:4 A4:2 B4:3! D5:3 G5:5 F5:6! G#5:3 r:2'
    t2 = 'A4:3! B4:3 C5:3 E5:2 D5:5 C5:4 B4:2 A4:3! B4:3 C5:3 F5:2 E5:9 r:2 F5:3! E5:3 F5:3 A5:2 G5:5 E5:4 C5:2 D5:3! F5:3 Bb5:5 G#5:6! F5:3 r:2'
    # a roda: harpa e vibrafone em 3+3+3+2, sem parar de ponta a ponta (no Vazio ficam só o vidro e a celesta)
    roda = [0, 2, 4, 1, 3, 5, 2, 4, 6, 5, 3]; arp(M, harpa, 0, P[:36], C, roda, 45, 83, .5, .9, .45, cel=1); arp(M, harpa, pt(40), P[40:], C, roda, 45, 83, .5, .9, .45, cel=1)
    arp(M, vibrafone, 0, I + A, C, [None, None, 3, None, None, 4, None, None, 5, None, 4], 54, 86, .4, .7, .5, cel=1); arp(M, celesta, pt(12), B, C, [4, None, 5, 3, None, 4, 5, None, 6, 4, None], 61, 93, .36, .6, .5, cel=1)
    arp(M, vidro, 0, I + A, C, [None, 5, None, None, None, 6, None, None, None, 4, None], 66, 93, .3, .5, .7, cel=1, dur=3)
    # chão grave que respira a cada porta
    bordao(M, 0, P, C, 'F#1', .5, .8, .25, 420); baixos(M, cordas, pt(4), P[4:20], C, [(0, 6, 0), (6, 5, 7)], 2, .5, .75, .25, corpo='cello'); baixos(M, pizz, pt(12), B, C, [(0, 2, 0), (3, 2, 7), (6, 2, 12), (9, 2, 7)], 2, .55, .8, .3)
    # a voz sozinha com a roda
    M.canta('voz', pt(4), a, .85, .75, .05, 0, .7); colcha(M, cordas, pt(4), A, C, 54, 74, 4, .3, .5); M.canta('flauta', pt(8), 'r:11 A5:6~ F#5:5 r:11 r:5 C#6:6~', .4, .7, -.35)
    # as cordas respondem, e os tambores começam longe
    M.canta('violino', pt(12), b, .72, .5, -.22); M.canta('cello', pt(12), b, .5, .45, .25, -1); colcha(M, cordas, pt(12), B, C, 52, 73, 4, .42, .6); M.ritmo(pt(12), pt(20), 1, {'doum': 'X.....x..x.', 'ka': '..o..o..o.o', 'tek': '....x.....x'}, .7, .45); M.canta('trompa', pt(16), 'F#4:6 E4:5 D4:6 F#4:5 F#4:6 D4:5 G#4:6 F4:3 r:2', .5, .6, -.3); M.b('sobe', pt(20) - 9, .9)
    # todos: trompas e coro com o Tema dos Irmãos, cordas em motor, taiko no 3+3+3+2
    M.ritmo(pt(20), pt(36), 1, {'taiko': 'X..x..x..x.' + 'X..x..x..xx', 'taikao': 'X..........', 'ka': '.oo.oo.oo.o', 'caixa': '......o...o'}, .9, .45); motor(M, stacc, pt(20), T1 + T2, C, [0, 7, 12, 0, 7, 12, 0, 12, 7, 'X12', 7], 1, 2, .5, corpo='cello'); baixos(M, cordas, pt(20), T1 + T2, C, [(0, 6, 0), (6, 5, 0)], 1, .6, .8, .2, corpo='baixo')
    for i, (t, q) in enumerate(((t1, T1), (t2, T2))):
        z = pt(20 + 8 * i); M.b('prato', z, .9); M.b('gongo', z, .5 + .2 * i); [M.b('timpano', z + 88 - q, .5 + (11 - q) * .04, .8) for q in range(11, 0, -1)]; M.canta('trompa', z, t, .85, .55, -.2); M.dedilha(metais, z, t, .30 + .12 * i, .5, 0, .7, corpo='trompete'); M.canta('violino', z, t, .5 + .1 * i, .45, .3, 1); colcha(M, coro, z, q, C, 53, 76, 4, .62 + .08 * i, .85, vog='a'); colcha(M, metais, z, q, C, 40, 61, 3, .5, .5, corpo='trombone'); arp(M, cordas, z, q, C, [3, 4, 5, 3, 4, 5, 6, 5, 4, 5, 3], 57, 86, .3, .45, .35, cel=1, dur=.9, atq=.02, sol=.1)
        for k in range(8): M.n(tubular, z + k * C, 5, baixo(q[k], 4), .45, .55, .6)
    M.b('sobe', pt(28) - 9, 1); M.b('prato', pt(35) + 6, .7)
    # o Vazio: a roda para, sobra o vidro
    M.b('baque', pt(36), .9, 1, .7); arp(M, vidro, pt(36), V, C, [2, None, None, 4, None, None, 5, None, None, 3, None], 58, 88, .4, .8, .7, cel=1, dur=4); M.canta('voz', pt(36), 'C#5:9 r:2 D5:6 B4:5 C#5:3 A4:3 G#4:5 F#4:9 r:2', .55, .95, -.2, 0, .55); colcha(M, coro, pt(36), V, C, 49, 69, 4, .32, .55, vog='u'); M.n(sino, pt(36), 8, 'F#3', .6, .8, .8); M.n(sino, pt(38), 8, 'F#3', .5, .7, .8)
    # a voz volta, com a orquestra embaixo, e a porta fica aberta para o começo
    M.canta('voz', pt(40), a2, .9, .7, .05); M.canta('violino', pt(40), a2, .42, .55, -.3, 1); colcha(M, cordas, pt(40), A2, C, 52, 74, 4, .42, .65); colcha(M, coro, pt(40), A2, C, 50, 69, 4, .36, .6, vog='u'); M.canta('trompa', pt(44), 'E4:9 r:2 F#4:6 E4:5 D4:9 r:2 C#4:6 F4:3 r:2', .42, .65, .3); baixos(M, cordas, pt(40), A2, C, [(0, 6, 0), (6, 5, 7)], 2, .5, .75, .25, corpo='cello'); M.ritmo(pt(40), pt(46), 1, {'doum': 'X.....o..o.'}, .5, .5); arp(M, celesta, pt(40), A2, C, [4, None, 5, 3, None, 4, 5, None, 6, 4, None], 61, 93, .3, .5, .55, cel=1)
    for i in (0, 4, 12, 40): M.n(tubular, pt(i), 6, 'F#4', .45, .6, .7)
    return M


# ===================================================================== MAPAS E LUGARES
@musica('c_campos', 'Trigo e Estrada', 'Campos Dourados', -16.5)
def _():
    """O primeiro mapa de todo mundo: passo de quem sai de casa com a espada nova. Ré maior, com o Tema dos Irmãos virado do avesso."""
    M = Mesa(126, 44 * 4, 'praca', 81); A = ['D', 'A/C#', 'Bm', 'G', 'D', 'G', 'Em', 'A']; A2 = ['D', 'A/C#', 'Bm', 'G', 'D/F#', 'G', 'A', 'D']; B = ['Bm', 'F#m', 'G', 'D', 'Em', 'Bm', 'C', 'A']; I = ['D', 'G', 'D', 'A']; P = I + A + A2 + B + A + A2
    a = 'D5:1.5! E5:.5 F#5:1 A5:1 G5:1 F#5:.5 E5:.5 C#5:2 D5:1.5 C#5:.5 B4:1 D5:1 B4:1 A4:.5 G4:.5 B4:2 A4:1 D5:1 F#5:1.5! E5:.5 D5:1 B4:1 G4:1 B4:1 E5:1 G5:.5 F#5:.5 E5:1 D5:1 C#5:1.5 D5:.5 E5:2'
    a2 = 'D5:1.5! E5:.5 F#5:1 A5:1 G5:1 F#5:.5 E5:.5 C#5:2 D5:1.5 C#5:.5 B4:1 D5:1 G5:1 F#5:.5 E5:.5 D5:2 A5:1.5! F#5:.5 D5:1 F#5:1 G5:1 F#5:.5 E5:.5 D5:1 B4:1 A4:1 B4:.5 C#5:.5 E5:1 C#5:1 D5:3 r:1'
    b = 'F#5:2! E5:1 D5:1 C#5:2 A4:2 B4:1 D5:1 G5:1.5 F#5:.5 F#5:3 r:1 G5:1.5! F#5:.5 E5:1 G5:1 F#5:1 D5:1 B4:2 C5:1.5 D5:.5 E5:1 G5:1 E5:1 F#5:.5 G5:.5 A5:2'
    arp(M, alaude, 0, P, 4, [0, 2, 3, 4, 2, 3, 4, 3], 45, 72, .55, .85, .22); baixos(M, pizz, 16, P[4:], 4, [(0, 1, 0), (1.5, .5, 12), (2, 1, 7), (3, .8, 12)], 2, .65, .8); M.ritmo(16, 176, .5, {'pandeiro': 'o.xoo.xo', 'doum': 'X..x.x..', 'choca': 'oxoxoxox'}, .6); M.ritmo(80, 112, .5, {'taiko': 'x..x..x.' + 'x..x.xx.'}, .5)
    M.canta('flauta', 16, a, .75, .4, -.2); M.dedilha(salterio, 16, a, .35, .35); M.canta('violino', 48, a2, .66, .4, .25); M.canta('flauta', 48, a2, .4, .4, -.25, 1); M.canta('trompa', 80, b, .7, .45, -.15, -1); M.canta('violino', 80, b, .6, .4, .25); colcha(M, cordas, 48, A2 + B, 4, 50, 72, 4, .4, .55); arp(M, harpa, 80, B, 4, [0, 2, 4, 3, 5, 4, 3, 2], 55, 86, .45, .7, .4)
    M.canta('gaita', 112, a, .5, .4, .2); M.canta('flauta', 112, a, .6, .4, -.25); colcha(M, cordas, 112, A + A2, 4, 50, 74, 4, .45, .6); M.canta('violino', 144, a2, .66, .4, .25); M.canta('flauta', 144, a2, .5, .4, -.25, 1); M.canta('trompa', 144, 'D4:4 C#4:4 B3:4 G3:4 F#3:4 G3:4 A3:4 D4:3 r:1', .5, .5, -.1); M.b('prato', 112, .5); M.b('sobe', 107.5, .6)
    return M


@musica('c_sitio', 'Fumaça na Chaminé', 'Sítio de Solmira', -17)
def _():
    """Tardezinha: violão de roça (alaúde), clarineta e um passarinho de celesta. Valsa devagar em Fá."""
    M = Mesa(92, 40 * 3, 'camara', 82); A = ['F', 'C/E', 'Dm', 'Bb', 'F/A', 'Gm', 'C7', 'F']; B = ['Dm', 'Am', 'Bb', 'F', 'Gm', 'Dm', 'G7', 'C7']; P = A + A + B + A + A
    a = 'C5:1.5 D5:.5 C5:1 A4:1 G4:2 F4:1 A4:1 D5:1 F5:1.5! D5:.5 Bb4:1 C5:1.5 A4:.5 F4:1 Bb4:1 A4:.5 G4:.5 D5:1 C5:1 Bb4:1 E4:1 F4:3'; b = 'D5:2 F5:1 E5:1 C5:2 D5:1.5 Bb4:.5 F4:1 A4:3 Bb4:1 D5:1 G5:1! F5:1 D5:1 A4:1 B4:1 D5:1 F5:1 E5:2 C5:1'
    arp(M, alaude, 0, P, 3, [0, 2, 3, 4, 3, 2], 41, 69, .5, .9, .25); baixos(M, pizz, 24, P[8:], 3, [(0, 1, 0), (2, .8, 7)], 2, .5, .7); M.canta('clarineta', 24, a, .7, .4, -.2); M.canta('oboe', 48, b, .5, .45, .2); colcha(M, cordas, 48, B + A + A, 3, 50, 70, 4, .34, .55); M.canta('clarineta', 72, a, .6, .4, -.2); M.canta('violino', 72, a, .36, .45, .3, 1); arp(M, harpa, 72, A, 3, [0, 2, 4, 5, 4, 2], 53, 82, .4, .6, .4)
    M.canta('violino', 96, a, .55, .45, .2); M.canta('cello', 96, 'F3:3 E3:3 D3:3 Bb2:3 A2:3 G2:3 C3:3 F2:3', .5, .4, -.2); arp(M, celesta, 96, A, 3, [None, 5, None, 6, None, 5], 65, 91, .35, .6, .5); [M.n(celesta, t, .3, n, .3, .5, .6) for t, n in ((10, 'C6'), (10.4, 'D6'), (10.8, 'C6'), (34, 'F6'), (34.3, 'E6'), (70, 'A5'), (70.4, 'C6'))]; M.ritmo(48, 120, 1, {'ka': '.oo'}, .4)
    return M


@musica('c_casa', 'Luz Acesa na Janela', 'Sua Casa', -18)
def _():
    """A casa do jogador: piano de noite, caixinha de música e uma corda só. Dó maior, sem pressa."""
    M = Mesa(72, 28 * 4, 'camara', 83); A = ['Cadd9', 'G/B', 'Am7', 'Fmaj7', 'C/E', 'Dm7', 'G7sus4', 'C']; B = ['Am7', 'Em', 'F', 'C/E', 'Dm7', 'Am', 'F', 'G7']; P = A[:4] + A + B + A
    a = 'E5:1.5 D5:.5 C5:1 G4:1 D5:2 B4:2 C5:1.5 B4:.5 A4:1 E4:1 A4:3 r:1 G4:1 C5:1 E5:1 G5:1! F5:1.5 E5:.5 D5:2 C5:1 D5:1 G4:1 D5:1 C5:3 r:1'; b = 'A4:1 C5:1 E5:1.5 G5:.5 B4:3 r:1 A4:1 C5:1 F5:1.5 E5:.5 E5:2 G4:2 F5:1.5! E5:.5 D5:1 A4:1 C5:2 E5:2 A4:1 C5:1 F5:1 A5:1 G5:3 r:1'
    arp(M, piano, 0, P, 4, [0, 2, 3, 4, 5, 4, 3, 2], 40, 69, .36, .9, .35, dur=1.2); M.dedilha(piano, 16, a, .95, .35, 0, .62); M.dedilha(caixinha, 48, b, .55, .5, 1, .5); M.canta('cello', 48, b, .5, .45, -.2, -1); colcha(M, cordas, 48, B + A, 4, 48, 69, 4, .26, .5); M.dedilha(piano, 80, a, .9, .35, 0, .6); M.canta('violino', 80, a, .32, .5, .25); M.dedilha(caixinha, 96, 'G5:1 C6:1 E6:1 G6:1 F6:1.5 E6:.5 D6:2 C6:1 D6:1 G5:1 D6:1 C6:3 r:1', .4, .6, 0, .4)
    return M


@musica('m_ponte', 'Quem Atravessa Não Volta', 'Ponte dos Mortos', -16.5, grave_=1.3)
def _():
    """Tábuas, correntes e vento sobre o vazio: passo pesado em Sol menor, coro grave e a trompa chamando do outro lado."""
    M = Mesa(78, 32 * 4, 'vazio', 84); A = ['Gm', 'Gm/F', 'Eb', 'D', 'Gm', 'Bb', 'Cm', 'D']; B = ['Eb', 'Bb', 'Cm', 'Gm', 'Ab', 'Eb/G', 'Cm', 'D7']; P = ['Gm'] * 4 + A + B + A + ['Gm'] * 4
    a = 'G3:1.5! A3:.5 Bb3:1 D4:1 C4:1.5 Bb3:.5 A3:2 G3:1 Bb3:1 Eb4:1.5! D4:.5 D4:3 r:1 Bb3:1.5 C4:.5 D4:1 G4:1 F4:1.5! Eb4:.5 D4:2 C4:1 Eb4:1 D4:1 C4:1 D4:3 r:1'; b = 'Bb4:2! G4:1 Eb4:1 F4:2 D4:2 Eb4:1 G4:1 C5:1.5 Bb4:.5 Bb4:3 r:1 C5:2! Bb4:1 Ab4:1 G4:2 Bb4:2 Eb5:1.5! D5:.5 C5:1 G4:1 F#4:3 r:1'
    bordao(M, 0, P, 4, 'G1', .55, .9, .3, 420); M.ritmo(0, 128, 1, {'taikao': 'X.x.' + 'X.xo', 'corrente': '..o...x.'}, .7, .5); M.ritmo(48, 112, .5, {'osso': '..o..o.o', 'taiko': 'X..x..x.'}, .55, .5); M.canta('trompa', 16, a, .8, .65, -.2); M.canta('cello', 16, a, .5, .5, .2, -1); colcha(M, coro, 16, A, 4, 43, 62, 4, .5, .8, vog='u')
    M.canta('violino', 48, b, .66, .55, .2); M.canta('voz', 48, b, .4, .8, -.1); colcha(M, cordas, 48, B, 4, 50, 72, 4, .46, .65); colcha(M, coro, 48, B, 4, 46, 65, 4, .45, .7, vog='o'); motor(M, stacc, 48, B + A, 4, ['X0', None, 7, 0, 12, None, 7, 0], .5, 2, .5, corpo='cello')
    M.canta('trompa', 80, a, .85, .6, -.2, 1); M.dedilha(metais, 80, a, .55, .5, 0, .8, corpo='trombone'); M.canta('violino', 80, a, .5, .5, .3, 2); colcha(M, coro, 80, A, 4, 50, 72, 4, .7, .85, vog='a'); M.b('gongo', 48, .6); M.b('gongo', 80, .8); M.b('sobe', 77, .9)
    for i in range(0, 128, 16): M.n(sino, i, 5, 'G2', .6, .8, .8)
    return M


@musica('m_submersa', 'Ruas de Água', 'Cidade Submersa', -17, movimento=-7.5)
def _():
    """A cidade debaixo d'água: harpa e vidro em 6/8 que sobem como bolhas, coro ao longe e a melodia que chega embaçada. Mi menor dórico."""
    M = Mesa(150, 36 * 6, 'vazio', 85); A = ['Em9', 'A/E', 'Em9', 'A/E', 'C', 'G/B', 'Am7', 'B7sus4']; B = ['Cmaj7', 'D', 'Bm7', 'Em', 'Am7', 'Em/G', 'F#m7b5', 'B7']; P = ['Em9', 'A/E'] * 2 + A + A + B + A
    a = 'B4:3 E5:2 F#5:1 E5:4 C#5:2 B4:3 G5:2! F#5:1 E5:5 r:1 E5:3 D5:2 C5:1 B4:3 D5:3 C5:3 A4:2 C5:1 B4:5 r:1'; b = 'E5:3! G5:3 F#5:3 D5:3 D5:3 F#5:2 A5:1 G5:5 r:1 C5:3 E5:3 G5:3! E5:2 B4:1 A4:3 C5:3 B4:3 D#5:2 r:1'
    arp(M, harpa, 0, P, 6, [0, 2, 4, 5, 4, 3], 45, 81, .46, .9, .55, cel=1); arp(M, vidro, 0, P, 6, [None, None, 4, None, 6, None], 62, 91, .34, .7, .8, cel=1, dur=3); bordao(M, 0, P, 6, 'E1', .5, .8, .35, 460)
    M.canta('flauta', 24, a, .7, .75, -.25); M.canta('voz', 72, a, .7, .85, .1); colcha(M, cordas, 72, A, 6, 52, 74, 4, .32, .6); colcha(M, coro, 120, B, 6, 50, 72, 4, .42, .8, vog='u'); M.canta('violino', 120, b, .6, .6, .2); M.canta('cello', 120, b, .45, .55, -.25, -1); M.canta('flauta', 168, a, .55, .75, -.25); M.canta('voz', 168, a, .55, .85, .15); colcha(M, cordas, 168, A, 6, 52, 74, 4, .36, .65); M.ritmo(72, 216, 1, {'gota': 'o....o..x...', 'doum': 'x.....o..o..'}, .5, .7)
    for i in range(0, 216, 48): M.n(tubular, i, 5, 'E4', .4, .5, .8)
    return M


@musica('m_fundo', 'O que Mora Embaixo', 'O Fundo da Cidade', -17.5, grave_=1.6)
def _():
    """O Devorador Primordial dorme aqui: quase sem melodia, grave que ronca, sinos afogados e o tema da cidade em pedaços."""
    M = Mesa(58, 24 * 4, 'vazio', 86); P = ['Em', 'F', 'Em', 'Bb', 'Em', 'C', 'F', 'B7']; T = P * 3; bordao(M, 0, T, 4, 'E1', .65, .95, .35, 320, tenso=True); [M.n(rosnado, i, 5, m, .65, .8, .7) for i, m in ((4, 28), (20, 29), (36, 28), (52, 34), (68, 28), (84, 29))]
    M.ritmo(0, 96, 1, {'taikao': 'X.x.....', 'gota': '..o..x.o' + '.x...o..'}, .75, .75); arp(M, vidro, 0, T, 4, [3, None, None, 5, None, None, 4, None], 60, 86, .34, .8, .85, cel=1 / 2, dur=4); M.canta('cello', 16, 'B2:2 E3:1.5 F#3:.5 E3:3 r:1 B2:2 G3:1.5! F#3:.5 F3:3 r:1', .7, .7, -.2); colcha(M, coro, 32, P, 4, 41, 60, 4, .5, .8, vog='u')
    M.canta('voz', 48, 'B4:3 r:1 E5:2 F5:2 E5:3 r:1 D5:2 Bb4:2', .5, .95, .2, 0, .55); colcha(M, cordas, 64, P, 4, 46, 66, 4, .38, .7, trem=9); M.canta('trompa', 64, 'B2:2 E3:1.5 F3:.5 E3:4 B3:2! Bb3:2 A3:4 G3:2 E3:2 C3:4 F3:3 E3:1 D#3:4', .7, .75, -.2); M.b('gongo', 32, .7); M.b('baque', 64, 1); M.b('baque', 80, .8)
    for i in (0, 24, 48, 72): M.n(sino, i, 8, 'E2', .6, .8, .9)
    return M


@musica('m_castelo', 'Salão dos Estandartes', 'Castelo da Guilda', -16.5, tambor=-11)
def _():
    """O castelo da guilda: banquete e orgulho. Trompas em Si bemol, coro e tambor de festa; no meio, a conversa do alaúde com a flauta."""
    M = Mesa(108, 40 * 4, 'salao', 87); A = ['Bb', 'F/A', 'Gm', 'Eb', 'Bb/D', 'Eb', 'Cm', 'F']; A2 = ['Bb', 'F/A', 'Gm', 'Eb', 'Bb/D', 'Cm', 'F', 'Bb']; B = ['Gm', 'Dm', 'Eb', 'Bb', 'Cm', 'Gm', 'Ab', 'F']; P = A + A2 + B + A + A2
    a = 'Bb3:1.5! C4:.5 D4:1 F4:1 Eb4:1 D4:.5 C4:.5 A3:2 Bb3:1.5 C4:.5 D4:1 G4:1! Eb4:3 r:1 F4:1.5! Eb4:.5 D4:1 Bb3:1 G4:1 F4:.5 Eb4:.5 G4:2 Eb4:1 D4:.5 C4:.5 Eb4:1 G4:1 F4:3 r:1'; a2 = a.replace('G4:1 F4:.5 Eb4:.5 G4:2 Eb4:1 D4:.5 C4:.5 Eb4:1 G4:1 F4:3 r:1', 'Eb4:1 D4:.5 C4:.5 G4:2 F4:1 Eb4:.5 D4:.5 C4:1 A3:1 Bb3:3 r:1')
    b = 'D5:1.5! C5:.5 Bb4:1 D5:1 F5:2 D5:2 G5:1.5! F5:.5 Eb5:1 G4:1 F4:1 Bb4:1 D5:2 Eb5:1.5 D5:.5 C5:1 Eb5:1 D5:1 Bb4:1 G4:2 C5:1.5! Bb4:.5 Ab4:1 C5:1 A4:3 r:1'
    M.ritmo(0, 160, .5, {'taiko': 'X..xx.x.' + 'X..xx.xx', 'caixa': '..o...oo', 'pandeiro': 'o.x.o.xo'}, .7, .35); baixos(M, cordas, 0, P, 4, [(0, 1.8, 0), (2, 1.8, 7)], 2, .55, .75, .2, corpo='cello'); M.canta('trompa', 0, a, .8, .5, -.2); M.canta('trompa', 32, a2, .8, .5, -.2); M.dedilha(metais, 32, a2, .45, .45, 0, .75, corpo='trompete'); colcha(M, cordas, 0, A + A2, 4, 50, 72, 4, .42, .6)
    arp(M, alaude, 64, B, 4, [0, 2, 3, 4, 2, 3, 4, 3], 46, 74, .55, .9, .3); M.canta('flauta', 64, b, .7, .45, -.2); M.canta('violino', 80, 'Eb5:1.5 D5:.5 C5:1 Eb5:1 D5:1 Bb4:1 G4:2 C5:1.5! Bb4:.5 Ab4:1 C5:1 A4:3 r:1', .5, .45, .25); M.b('sobe', 92, .9); M.b('prato', 96, .9)
    M.canta('trompa', 96, a, .8, .5, -.2); M.canta('violino', 96, a, .6, .45, .25, 1); colcha(M, coro, 96, A + A2, 4, 50, 74, 4, .6, .8, vog='a'); colcha(M, metais, 96, A + A2, 4, 41, 62, 3, .5, .5, corpo='trombone'); M.canta('trompa', 128, a2, .85, .5, -.2); M.dedilha(metais, 128, a2, .55, .45, 1, .8, corpo='trompete'); M.canta('violino', 128, a2, .6, .45, .25, 1); M.b('prato', 128, .8)
    for i in (0, 32, 96, 128): M.n(tubular, i, 3, 'Bb3', .5, .6, .5)
    return M


# ===================================================================== OS JOGOS DO LIMIAR
@musica('j_blocos', 'Soldadinhos de Montar', 'Cofre dos Blocos', -16, ar=2.5)
def _():
    """Marchinha de brinquedo: marimba, caixinha, fagote de mentira (clarineta grave) e caixa clara de lata. Fá maior, travessa."""
    M = Mesa(132, 40 * 4, 'camara', 88); A = ['F', 'F', 'C7', 'F', 'Bb', 'F', 'G7', 'C7']; A2 = ['F', 'F', 'C7', 'F', 'Bb', 'Bdim', 'F/C', 'C7']; B = ['Dm', 'A7', 'Dm', 'D7', 'Gm', 'C7', 'F', 'C7']; P = A + A2 + B + A + A2
    a = 'C5:.5! C5:.5 D5:.5 C5:.5 F5:1 A5:1 G5:.5 F5:.5 E5:.5 F5:.5 C5:2 Bb4:.5 Bb4:.5 C5:.5 Bb4:.5 E5:1 G5:1 F5:.5 E5:.5 D5:.5 E5:.5 F5:2 D5:.5! F5:.5 Bb5:1 A5:.5 G5:.5 F5:1 C5:.5 F5:.5 A5:1 G5:.5 F5:.5 E5:1 D5:.5 G5:.5 B5:1! A5:.5 G5:.5 F5:.5 D5:.5 E5:1 G5:1 C5:2'
    a2 = a[:a.index('D5:.5 G5:.5 B5:1!')] + 'F5:1 A5:1! C6:1 A5:.5 F5:.5 G5:1 E5:1 F5:1 r:1'; b = 'A4:.5 D5:.5 F5:1 E5:.5 D5:.5 A4:1 G5:.5! F5:.5 E5:1 C#5:1 A4:1 F5:.5 E5:.5 D5:1 F5:1 A5:1 F#5:1.5! G5:.5 A5:1 D5:1 Bb5:.5! A5:.5 G5:1 D5:1 Bb4:1 E5:.5 F5:.5 G5:1 Bb5:1 G5:1 A5:1 F5:1 C5:1 A4:1 G4:.5 A4:.5 Bb4:.5 D5:.5 C5:2'
    M.ritmo(0, 160, .5, {'caixa': 'x.xxx.x.' + 'x.xxxxxx', 'choca': '.o.o.o.o', 'bumbo': 'X...X...'}, .6, .2); baixos(M, pizz, 0, P, 4, [(0, .6, 0), (1, .4, 12), (2, .6, 7), (3, .4, 12)], 2, .7, .9); M.dedilha(marimba, 0, a, 1, .25, 0, .75); M.dedilha(marimba, 32, a2, 1, .25, 0, .75); M.dedilha(caixinha, 32, a2, .45, .4, 1, .5); M.canta('clarineta', 0, 'F3:1 C3:1 F3:1 C3:1 ' * 2 + 'C3:1 G3:1 C3:1 G3:1 F3:1 C3:1 F3:2', .45, .25, -.3)
    M.canta('oboe', 64, b, .6, .3, .2); arp(M, pizz, 64, B, 4, [2, 4, 3, 4], 50, 72, .5, .7, .3, cel=1); M.dedilha(celesta, 64, b, .4, .4, 1, .5); M.dedilha(marimba, 96, a, .9, .25, 0, .75); M.canta('flauta', 96, a, .5, .3, -.25, 1); M.dedilha(marimba, 128, a2, .95, .25, 0, .8); M.canta('flauta', 128, a2, .55, .3, -.25, 1); M.dedilha(metais, 128, a2, .35, .3, 0, .6, corpo='trompete'); arp(M, pizz, 96, A + A2, 4, [2, 4, 3, 4], 50, 72, .5, .6, .3, cel=1); M.b('prato', 96, .5); M.b('prato', 159, .4)
    return M


@musica('j_ventos', 'Sem Olhar para Trás', 'Trilha dos Ventos', -15.5, ar=2.5, tambor=-9.5, bateria=-10)
def _():
    """Corrida: cordas em disparada, flauta na frente e tambor que não deixa parar. Lá menor, 168 por minuto."""
    M = Mesa(168, 64 * 4, 'praca', 89); A = ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'E']; B = ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'E']; C2 = ['Cm', 'Ab', 'Eb', 'Bb', 'Cm', 'Ab', 'Bb', 'G']; P = A + A + A + B + B + A + C2 + B
    a = 'A4:1! C5:.5 E5:.5 A5:1.5 G5:.5 F5:1 A5:.5 F5:.5 C5:2 E5:1! G5:.5 E5:.5 C5:1 E5:1 D5:1.5 E5:.5 G5:2 A5:1! E5:.5 C5:.5 A4:1 C5:1 F5:1.5! E5:.5 D5:.5 C5:.5 A4:1 B4:1 D5:1 G5:1 F5:.5 D5:.5 E5:3 r:1'; b = 'A5:2! F5:1 C5:1 B4:1 D5:1 G5:2 G5:1.5! F#5:.5 E5:1 B4:1 C5:1 E5:1 A5:2 A5:2! F5:1 A5:1 B5:1.5! A5:.5 G5:1 D5:1 E5:1 G5:1 C6:2! B5:1.5 A5:.5 G#5:2'
    c = 'C5:1! Eb5:.5 G5:.5 C6:1.5 Bb5:.5 Ab5:1 C6:.5 Ab5:.5 Eb5:2 G5:1! Bb5:.5 G5:.5 Eb5:1 G5:1 F5:1.5 G5:.5 Bb5:2 C6:1! G5:.5 Eb5:.5 C5:1 Eb5:1 Ab5:1.5! G5:.5 F5:.5 Eb5:.5 C5:1 D5:1 F5:1 Bb5:1 Ab5:.5 F5:.5 G5:3 r:1'
    motor(M, stacc, 0, P, 4, ['X0', 7, 12, 7, 0, 7, 12, 7], .5, 3, .55, 1, .2, corpo='cello'); baixos(M, cordas, 0, P, 4, [(0, 1.5, 0), (1.5, 1.4, 0), (3, .9, 7)], 2, .6, .8, .15, corpo='baixo'); M.ritmo(0, 256, .5, {'taiko': 'X..X..X.', 'caixa': '..x...x.', 'choca': 'oxoxoxox'}, .75, .25); M.ritmo(64, 256, .5, {'tom': '.....x.x' + '....xxxx', 'pandeiro': 'x.x.x.x.'}, .5, .25)
    M.canta('flauta', 32, a, .8, .35, -.2); M.canta('violino', 64, a, .66, .35, .25); M.canta('flauta', 64, a, .5, .35, -.25, 1); M.canta('trompa', 96, b, .7, .4, -.2, -1); M.canta('violino', 96, b, .6, .35, .25); colcha(M, cordas, 96, B + B, 4, 52, 76, 4, .45, .6); M.canta('violino', 128, b, .66, .35, .25); M.canta('flauta', 128, b, .5, .35, -.25); M.canta('trompa', 128, b, .6, .4, -.1, -1)
    M.canta('flauta', 160, a, .8, .35, -.2); arp(M, marimba, 160, A, 4, [0, 2, 4, 3, 5, 4, 3, 2], 57, 84, .5, .7, .3); M.b('sobe', 185, .9); M.b('prato', 192, .8); M.canta('violino', 192, c, .7, .35, .25); M.canta('flauta', 192, c, .55, .35, -.25); colcha(M, cordas, 192, C2 + B, 4, 52, 77, 4, .5, .65); M.canta('trompa', 224, b, .75, .4, -.2, -1); M.canta('violino', 224, b, .66, .35, .25); M.dedilha(metais, 224, b, .4, .35, 0, .7, corpo='trompete'); M.b('prato', 224, .8); M.b('prato', 96, .7)
    return M


def bip(m, d, v, onda_=.5, cai=0.):
    """voz de máquina antiga: onda quadrada com largura de pulso, em 'degraus' de volume, como num fliperama"""
    N = am(d + .03); t = np.arange(N) / SR; f = hz(m) * (1 + (.006 * np.sin(2 * np.pi * 6 * t)) * (t > .14)); ph = np.cumsum(f) / SR % 1; H = min(18, int(9000 / hz(m))); y = sum((2 / (k * np.pi)) * np.sin(np.pi * k * onda_) * np.cos(2 * np.pi * k * ph) for k in range(1, max(2, H + 1))); e = np.exp(-t * cai) if cai else 1. - .35 * np.minimum(1, t / .25); e = np.ceil(e * 12) / 12; q = np.minimum(1, np.minimum(t / .002, (d + .03 - t) / .02).clip(0)); return abre(y * e * q * v * .34, 0)


def tri(m, d, v): N = am(d + .02); t = np.arange(N) / SR; ph = np.cumsum(np.full(N, float(hz(m)))) / SR % 1; y = np.round((4 * np.abs(ph - .5) - 1) * 7) / 7; return abre(y * np.minimum(1, ((d + .02 - t) / .015).clip(0)) * v * .5, 0)


@musica('j_fliper', 'Ficha na Mão', 'Fliperama do Limiar', -16, ar=1.0, movimento=-8, melodia=-3)
def _():
    """O fliperama: três vozes de máquina antiga (duas quadradas e uma triangular) e chiado no lugar da bateria. O Tema dos Irmãos em pulinhos."""
    M = Mesa(144, 40 * 4, 'camara', 90); A = ['Am', 'F', 'G', 'Am', 'Am', 'F', 'G', 'E']; B = ['F', 'G', 'C', 'Am', 'F', 'G', 'E', 'E']; P = A + A + B + A + B
    a = 'A4:.5! A4:.25 B4:.25 C5:.5 E5:.5 A4:.5 C5:.5 E5:1 F5:.5 E5:.5 D5:.5 C5:.5 A4:1 C5:1 B4:.5! B4:.25 C5:.25 D5:.5 G5:.5 B4:.5 D5:.5 G5:1 E5:.5 D5:.5 C5:.5 B4:.5 A4:2 A4:.5! A4:.25 B4:.25 C5:.5 E5:.5 A5:1 G5:.5 E5:.5 F5:.5 A5:.5 F5:.5 C5:.5 A4:1 F5:1 G5:.5! F5:.5 E5:.5 D5:.5 B4:.5 D5:.5 G5:1 G#5:.5 E5:.5 B4:.5 G#4:.5 E5:2'
    b = 'A5:1! F5:.5 C5:.5 F5:.5 A5:.5 C6:1 B5:1 G5:.5 D5:.5 G5:.5 B5:.5 D6:1 C6:1! G5:.5 E5:.5 G5:.5 C6:.5 E6:1 C6:.5 B5:.5 A5:.5 G5:.5 E5:2 A5:1! F5:.5 C5:.5 F5:.5 A5:.5 C6:1 D6:1 B5:.5 G5:.5 B5:.5 D6:.5 G5:1 E6:.5! D6:.5 C6:.5 B5:.5 G#5:.5 B5:.5 E5:1 G#5:.5 B5:.5 E6:1 E5:2'
    baixos(M, tri, 0, P, 4, [(q * .5, .42, (0, 0, 12, 0, 7, 0, 12, 7)[q]) for q in range(8)], 2, .75, 1, .05); arp(M, bip, 0, P, 4, [0, 1, 2, 3, 2, 1, 2, 3] * 2, 57, 79, .4, .6, .1, cel=.25, onda_=.125, cai=9); M.ritmo(0, 160, .25, {'bumbo': 'X.....x.X.......', 'caixa': '....X.......X..x', 'choca': 'o.o.o.o.o.o.o.oo'}, .7, .05)
    M.dedilha(bip, 0, a, 1, .12, 0, .8); M.dedilha(bip, 32, a, 1, .12, 0, .8); M.dedilha(bip, 32.25, a, .3, .12, 0, .6, onda_=.25); M.dedilha(bip, 64, b, 1, .12, 0, .8, onda_=.25); M.dedilha(bip, 64, b, .4, .12, -1, .7); M.dedilha(bip, 96, a, 1, .12, 1, .75, onda_=.25); M.dedilha(bip, 96, a, .5, .12, 0, .8); M.dedilha(bip, 128, b, 1, .12, 0, .85); M.dedilha(bip, 128.25, b, .32, .12, 0, .6, onda_=.125)
    return M


# ===================================================================== O TEMA DO JOGO (tela de entrada; o trailer usa a mesma melodia)
@musica('t_reino', 'O Reino que se Partiu', 'Tela de entrada', -15.5, ar=3.0, grave_=1.0, tambor=-10.5, fundo=-12)
def _():
    """O Tema dos Irmãos inteiro: primeiro um piano sozinho, depois o violoncelo, depois todo mundo, e no fim só o piano de novo.
    Ré menor; no auge sobe uma terça (Fá menor), e volta para casa pelo Lá maior."""
    M = Mesa(98, 36 * 4, 'catedral', 91)
    I = ['Dm', 'Dm/C', 'Bbmaj7', 'A7sus4']; T1 = ['Dm', 'C/E', 'Bbmaj7', 'F/A', 'Gm', 'Dm/F', 'Eb', 'A7']; B = ['Bb', 'C', 'Dm', 'Am', 'Bb', 'Gm7', 'Em7b5', 'A7']; T2 = ['Fm', 'Eb/G', 'Dbmaj7', 'Ab/C', 'Bbm', 'Fm/Ab', 'Gb', 'C7']; F = ['Dm', 'C/E', 'Bbmaj7', 'F/A', 'Gm7', 'Dm/F', 'A7sus4', 'A7']
    P = I + T1 + B + T2 + F; t = lambda i: i * 4      # 0 abre · 4 violoncelo · 12 cordas e trompas · 20 todos · 28 volta
    t1 = 'D4:1! E4:1 F4:1 A4:1! G4:2 F4:1 E4:1 D4:1 E4:1 F4:1 Bb4:1! A4:3 r:1 Bb4:1.5! A4:.5 Bb4:1 D5:1 C5:1.5 A4:.5 F4:2 G4:1 Bb4:1 Eb5:1.5! D5:.5 C#5:3 r:1'
    t2 = 'F4:1! G4:1 Ab4:1 C5:1! Bb4:2 Ab4:1 G4:1 F4:1 G4:1 Ab4:1 Db5:1! C5:3 r:1 Db5:1.5! C5:.5 Db5:1 F5:1 Eb5:1.5 C5:.5 Ab4:2 Bb4:1 Db5:1 Gb5:1.5! F5:.5 E5:3 r:1'
    b = 'D5:1.5! C5:.5 Bb4:1 F4:1 G4:1 C5:1 E5:2 A4:1.5 G4:.5 F4:1 D4:1 E4:1 A4:1 C5:2 D5:1.5! F5:.5 G5:1 F5:1 Bb4:1 D5:1 G5:2! E5:1 D5:1 Bb4:1 G4:1 A4:1 C#5:1 E5:2'
    fim = 'D4:1 E4:1 F4:1 A4:1 G4:2 F4:1 E4:1 D4:1 E4:1 F4:1 Bb4:1 A4:3 r:1 Bb4:1 A4:.5 G4:.5 F4:1 D4:1 F4:2 A4:2 D4:2 E4:2 C#4:3 r:1'
    bordao(M, 0, I + T1, 4, 'D1', .5, .85, .3, 420); bordao(M, t(28), F, 4, 'D1', .4, .7, .3, 420)
    # sozinho
    M.dedilha(piano, 0, 'D5:1 E5:1 F5:1 A5:1 G5:2 F5:1 E5:1 D5:1 E5:1 F5:1 Bb5:1 A5:4', .8, .5, 0, .55); arp(M, harpa, 0, I, 4, [0, 2, 4, 3, 5, 4, 3, 2], 43, 74, .34, .8, .5); M.n(sino, 0, 6, 'D3', .5, .7, .8); M.n(sino, 8, 6, 'A2', .4, .6, .8); M.canta('voz', 8, 'D5:3 E5:1 A4:4', .4, .85, .1, 0, .6)
    # o violoncelo conta
    M.canta('cello', t(4), t1, .85, .55, -.15); arp(M, harpa, t(4), T1, 4, [0, 2, 4, 3, 5, 4, 3, 2], 43, 76, .45, .85, .45); colcha(M, cordas, t(4), T1, 4, 53, 72, 4, .34, .55); M.dedilha(piano, t(8), 'Bb5:1.5 A5:.5 Bb5:1 D6:1 C6:1.5 A5:.5 F5:2 G5:1 Bb5:1 Eb6:1.5 D6:.5 C#6:3 r:1', .4, .55, 0, .5); M.ritmo(t(8), t(12), 1, {'taikao': 'x.......' + 'x...x...'}, .7, .6); M.b('sobe', t(12) - 4, .8)
    # as cordas e as trompas respondem
    M.canta('violino', t(12), b, .72, .5, .22); M.canta('trompa', t(12), 'D4:4 E4:4 F4:4 E4:4 F4:4 G4:4 G4:4 E4:3 r:1', .6, .55, -.25); colcha(M, cordas, t(12), B, 4, 50, 72, 4, .42, .6); motor(M, stacc, t(12), B, 4, ['X0', 7, 12, 7, 0, 7, 12, 7], .5, 2, .5, corpo='cello'); baixos(M, cordas, t(12), B, 4, [(0, 1.9, 0), (2, 1.9, 7)], 2, .5, .75, .2, corpo='baixo'); M.ritmo(t(12), t(20), .5, {'taiko': 'X..x..x.' + 'X..x..xx', 'ka': '..o..o.o'}, .75, .45); colcha(M, coro, t(16), B[4:], 4, 50, 69, 4, .42, .8, vog='u'); M.b('sobe', t(20) - 6, 1)
    # todos
    M.ritmo(t(20), t(28), .5, {'taiko': 'X..xX.x.' + 'X..xX.xx', 'taikao': 'X.......', 'caixa': '....o..o' + '....o.oo', 'ka': '.oo.o.oo'}, .9, .45); motor(M, stacc, t(20), T2, 4, ['X0', 7, 12, 7, 'X0', 7, 12, 7], .5, 2, .55, corpo='cello'); baixos(M, cordas, t(20), T2, 4, [(0, 1.9, 0), (2, 1.9, 0)], 1, .6, .85, .2, corpo='baixo')
    M.b('prato', t(20), 1); M.b('gongo', t(20), .8); M.b('prato', t(24), .8); M.canta('trompa', t(20), t2, .9, .55, -.2); M.dedilha(metais, t(20), t2, .5, .5, 0, .8, corpo='trompete'); M.canta('violino', t(20), t2, .64, .45, .28, 1); colcha(M, coro, t(20), T2, 4, 53, 77, 4, .74, .85, vog='a'); colcha(M, metais, t(20), T2, 4, 40, 61, 3, .5, .55, corpo='trombone'); colcha(M, cordas, t(20), T2, 4, 53, 80, 4, .4, .55)
    [M.b('timpano', t(28) - 4 + q * .5, .5 + q * .06, .8) for q in range(8)]; [M.n(tubular, t(20 + 2 * i), 4, n, .55, .6, .6) for i, n in enumerate(('F3', 'Db3', 'Bb3', 'C3'))]
    # e de novo só ele
    M.n(sino, t(28), 7, 'D3', .7, .8, .85); M.b('baque', t(28), .9); M.dedilha(piano, t(28), fim, .9, .5, 1, .55); M.canta('cello', t(28), 'D3:4 E3:4 D3:4 C3:4 Bb2:4 A2:4 A2:7 r:1', .5, .55, -.15); arp(M, harpa, t(28), F, 4, [0, 2, 4, 3, 5, 4, 3, 2], 43, 74, .34, .75, .5); colcha(M, cordas, t(28), F, 4, 53, 72, 4, .28, .6); M.canta('voz', t(32), 'r:4 A4:4 D5:4 E5:3 r:1', .42, .85, .1, 0, .55)
    return M
