"""As masmorras: cada uma com a sua música (24/12). Ver musicas.py."""
from musicas import *
LISTA = {}


def musica(nome, titulo, onde, volume=-16.5, **k):
    def d(f): LISTA[nome] = (f, titulo, onde, volume, k); return f
    return d


@musica('m_catacumbas', 'Ossuário', 'Catacumbas do Ossário', -17, grave_=1.5)
def _():
    M = Mesa(60, 28 * 4, 'catedral', 21); P = ['Cm', 'Db', 'Cm', 'Bbm', 'Cm', 'Ab', 'Db', 'Cm']; canto = 'C3:2 Db3:1 C3:1 F3:2 Eb3:1 Db3:1 Eb3:1.5 Db3:.5 C3:2 Db3:1 Bb2:1 Db3:2 C3:1 Eb3:1 G3:2! Ab3:1.5 G3:.5 Eb3:2 F3:1 Eb3:1 Db3:1 Db3:1 C3:3 r:1'
    bordao(M, 0, P[:4] + repete(P, 3), 4, 'C2', .6, .75, .3, 420)
    b = 0
    for rep in (16, 48, 80):
        b = rep
        for tk in canto.split():
            n_, d = tk.split(':'); d = float(d.rstrip('!~'))
            if n_ != 'r':
                m = midi(n_); M.n(coro, b, d, m, .62, .8, .7, vog='o', atq=.12); M.n(coro, b, d, m + 12 if rep == 80 else m - 12, .5, .55, .7, vog='o', atq=.14)
                if rep > 16: M.n(coro, b, d, m + 7 if (m + 7) % 12 not in (8,) or True else m, .34, .5, .7, vog='u', atq=.16)
            b += d
    baixos(M, pizz, 16, repete(P, 3), 4, [(0, 1, 0), (1.5, .5, 0), (2.5, 1, 7)], 2, .62, .75, .5); M.ritmo(16, 112, .25, {'osso': 'o..x..o.....x.o.' + 'o.x...o..x....oo'}, .8, .55); M.ritmo(48, 112, 4, {'taikao': 'X'}, .6, .6); M.ritmo(80, 112, .5, {'taiko': '...x..o.'}, .5, .6)
    colcha(M, orgao, 48, repete(P, 2), 4, 43, 62, 3, .3, .55, .6); M.canta('cello', 80, 'G3:3 Ab3:1 F3:4 G3:2 Eb3:2 Db3:3 C3:1 Eb3:2 G3:2 C4:3! Bb3:1 Ab3:2 F3:2 G3:4', .5, .6, .15); M.canta('violino', 48, 'C5:4 Db5:3 C5:1 G4:4 F4:4 G4:2 C5:2 Eb5:3! C5:1 Db5:2 F4:2 G4:4', .3, .8, -.3)
    for i in range(0, 112, 16): M.n(tubular, i, 3, 'C4' if i % 32 == 0 else 'G3', .5, .55, .8)
    return M


@musica('m_prisao', 'Entre um Mundo e Outro', 'A Prisão entre Mundos', -16.5, grave_=1)
def _():
    M = Mesa(76, 32 * 4, 'caverna', 22); P = ['F#m', 'D', 'Bm', 'C#', 'F#m', 'A', 'Bm', 'C#7']; ost = [(0, .5, 0), (.75, .25, 0), (1, .5, 7), (2, .5, 0), (2.75, .25, 12), (3, .5, 7), (3.5, .5, 0)]
    M.ritmo(0, 128, .5, {'corrente': '..x.....' + '......x.', 'metal': '........' + '....o...'}, .85, .5); M.ritmo(16, 128, .25, {'taiko': 'X.....o.x.......' + 'X.....o.x...o.o.'}, .8, .4); M.ritmo(64, 128, .5, {'bigorna': '....x...' + '....x.o.'}, .5, .5)
    bordao(M, 0, P[:4] + repete(P, 3) + ['F#m', 'F#m', 'Bm', 'Bm'], 4, 'F#1', .55, .7, .2, 500)
    baixos(M, stacc, 16, repete(P, 3) + P[:4], 4, ost, 2, .6, .8, .25, corpo='cello'); a = 'F#4:1.5 G#4:.5 A4:1 C#5:1 B4:1.5 A4:.5 F#4:2 F#4:1 B4:1 D5:1.5! C#5:.5 C#5:2 G#4:2 F#4:1.5 G#4:.5 A4:1 C#5:1 E5:1.5! D5:.5 C#5:2 D5:1 C#5:.5 B4:.5 F#4:2 G#4:3 r:1'
    M.canta('trompa', 16, a, .7, .6, -.2, -1); M.canta('voz', 48, a, .5, .8, .15); colcha(M, vidro, 48, P, 4, 66, 85, 3, .42, .5, .6); colcha(M, cordas, 48, P, 4, 52, 71, 4, .3, .55, trem=7)
    M.canta('trompa', 80, a, .66, .6, -.25); M.canta('cello', 80, a, .6, .5, .2, -1); colcha(M, coro, 80, P, 4, 54, 73, 4, .5, .55, vog='o'); colcha(M, cordas, 80, P, 4, 57, 78, 4, .46, .55); M.b('gongo', 80, .7); M.n(coro, 112, 8, ['F#3', 'C#4', 'F#4', 'A4'], .45, .5, vog='u'); M.n(coro, 120, 8, ['F#3', 'D4', 'F#4', 'B4'], .42, .5, vog='u'); M.canta('voz', 112, 'C#5:4~ A4:2 F#4:2 D5:3 B4:1 F#4:3 r:1', .4, .9)
    return M


@musica('m_espinhos', 'A Coroa que Fere', 'A Cidade dos Espinhos')
def _():
    M = Mesa(92, 40 * 4, 'salao', 23); P = ['Em', 'F', 'Em', 'Dm', 'Em', 'Am', 'F', 'Em']; B = ['Am', 'Em', 'F', 'C', 'Dm', 'Am', 'F', 'B']; tk = {'taiko': 'X..x..x.x...x.oo', 'taikao': 'X.......X.......', 'ka': '..o...o...o.o...'}
    M.ritmo(0, 160, .25, tk, .75, .3); M.ritmo(32, 160, .5, {'choca': 'oxoxoxox'}, .6); baixos(M, stacc, 0, P[:4] + P + P + B + P + P[:4], 4, [(0, .5, 0), (.5, .5, 0), (1.5, .5, 12), (2, .5, 0), (3, .5, 7), (3.5, .5, 1 * 12)], 2, .62, .7, .25)
    a = 'B4:1 C5:.5 B4:.5 A4:.5 B4:.5 G4:1 A4:1.5 G4:.5 F4:2 G4:.5 A4:.5 B4:1 E5:1.5! D5:.5 A4:1 D5:.5 C5:.5 A4:2 B4:1 G4:.5 A4:.5 B4:.5 D5:.5 E5:1 C5:1.5 B4:.5 A4:2 A4:.5 G4:.5 F4:1 A4:.5 C5:.5 F5:1! E5:3 r:1'
    M.canta('oboe', 16, a, .72, .45, .1); M.canta('oboe', 48, a, .62, .45, .15); M.canta('violino', 48, a, .5, .4, -.25); colcha(M, coro, 48, P, 4, 48, 67, 4, .52, .55, vog='o')
    M.canta('trompa', 80, 'A3:2 C4:1 E4:1 G4:3 E4:1 F4:1.5 G4:.5 A4:2! G4:3 E4:1 F4:1 E4:1 D4:1 F4:1 E4:3 C4:1 A3:1 C4:1 F4:2 F#4:2 D#4:2', .72, .5, -.15); colcha(M, cordas, 80, B, 4, 55, 76, 4, .5, .6); colcha(M, coro, 80, B, 4, 52, 72, 4, .6, .55, vog='a')
    M.canta('violino', 112, a, .55, .4, -.25); M.canta('oboe', 112, a, .5, .45, .25, 0); M.dedilha(metais, 112, 'E3:4! F3:4 E3:4 D3:4 E3:4 A3:4 F3:4 E3:4', .5, .4, 0, .75); colcha(M, coro, 112, P, 4, 55, 76, 4, .66, .6, vog='a'); colcha(M, cordas, 112, P, 4, 59, 80, 4, .52, .5); M.b('prato', 112, .9); M.b('gongo', 80, .7); M.b('sobe', 107.3, .8)
    M.canta('oboe', 144, 'E5:3~ D5:.5 C5:.5 C5:2 A4:2 B4:4 A4:2 F4:2', .5, .6, .1)
    return M


@musica('m_biblioteca', 'O Último Leitor', 'A Biblioteca do Fim', -17)
def _():
    M = Mesa(112, 56 * 3, 'camara', 24); A = ['Am', 'E/G#', 'Am/G', 'D/F#', 'F', 'Am/E', 'B7', 'E7']; A2 = ['Am', 'E/G#', 'Am/G', 'D/F#', 'F', 'Dm', 'E7', 'Am']; B = ['F', 'C/E', 'Dm', 'Am', 'Bb', 'F/A', 'B7', 'E7']; P = ['Am', 'Am', 'E7', 'E7'] * 2 + A + A2 + B + B + A + A2
    M.ritmo(0, 168, .5, {'relogio': 'x.o.o.'}, .9, .3); baixos(M, pizz, 0, P, 3, [(0, 1, 0), (1, .8, 12), (2, .8, 7)], 2, .55, .85, .25); arp(M, pizz, 24, P[8:], 3, [None, None, 2, 3, 4, 3], 57, 79, .42, .6, .3)
    a = 'E5:1 C5:.5 E5:.5 A5:1 G#5:1 E5:2 C5:1 B4:.5 C5:.5 E5:1 F#5:1 D5:2 A4:.5 C5:.5 F5:1 E5:1 C5:1 A4:2 B4:.5 D#5:.5 F#5:1 A5:1! G#5:2 r:1'; a2 = 'E5:1 C5:.5 E5:.5 A5:1 G#5:1 E5:2 C5:1 B4:.5 C5:.5 E5:1 F#5:1 D5:2 A4:.5 C5:.5 F5:1 E5:1 F5:1 D5:1 A4:1 G#4:.5 B4:.5 E5:1 D5:1 C5:.5 B4:.5 A4:2'
    b = 'A4:1.5 C5:.5 F5:1 E5:2 G4:1 F4:1 A4:1 D5:1 C5:2 E5:1 D5:1.5 F5:.5 Bb5:1! A5:1 F5:1 C5:1 B4:1 D#5:1 F#5:1 E5:2 r:1'
    M.dedilha(celesta, 24, a, .95, .4, 0, .6); M.dedilha(celesta, 48, a2, .95, .4, 0, .6); M.canta('clarineta', 48, 'A3:3 G#3:3 G3:3 F#3:3 F3:3 D4:2 F4:1 E4:3 A3:2 r:1', .4, .4, -.2); M.canta('clarineta', 72, b, .62, .4, -.15); M.canta('clarineta', 96, b, .5, .4, -.2); M.canta('violino', 96, b, .42, .45, .25); colcha(M, cordas, 72, B + B, 3, 50, 69, 4, .26, .5); arp(M, harpa, 72, B + B, 3, [0, 2, 3, 4, 3, 2], 45, 77, .4, .55, .4)
    M.dedilha(celesta, 120, a, .85, .4, 0, .6); M.canta('flauta', 120, a, .42, .4, .2); M.dedilha(celesta, 144, a2, .85, .4, 0, .6); M.canta('flauta', 144, a2, .42, .4, .2); M.canta('cello', 120, 'A3:3 G#3:3 G3:3 F#3:3 F3:3 E3:3 D#3:2 F#3:1 E3:3 A3:3 G#3:3 G3:3 F#3:3 F3:3 D3:3 E3:3 A3:2 r:1', .5, .4, -.2); colcha(M, cordas, 120, A + A2, 3, 52, 72, 4, .28, .5)
    return M


@musica('m_estrada', 'Passos no Céu', 'A Estrada entre as Estrelas', -16.5)
def _():
    M = Mesa(96, 40 * 4, 'vazio', 25); A = ['D', 'A/C#', 'Bm', 'G', 'D', 'A/C#', 'Em', 'A']; B = ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'Em', 'A7sus4']; P = ['D', 'G', 'D', 'G'] + A + B + A + B + ['D', 'G', 'D', 'A7sus4']
    arp(M, harpa, 0, P, 4, [0, 2, 3, 5, 4, 3, 5, 6, 0, 2, 3, 5, 4, 3, 2, 3], 45, 88, .4, .75, .45, .25, .8); arp(M, celesta, 16, P[4:], 4, [6, None, None, 5, None, None, 4, None], 62, 93, .34, .55, .6); baixos(M, grave, 16, P[4:36], 4, [(0, 3.6, 0)], 1, .5, .6, .05)
    for i, c in enumerate(P): M.n(vidro, i * 4, 3.6, tons(c, 69, 84)[:3], .34, .45, .6)
    a = 'D4:1.5 E4:.5 F#4:1 A4:1 E4:1.5 A4:.5 C#5:2 D5:1 C#5:1 B4:1 F#4:1 G4:1.5 A4:.5 B4:2 A4:1.5 B4:.5 D5:1 F#5:1! E5:1.5 D5:.5 C#5:2 B4:1 G4:1 E4:1 G4:1 A4:3 r:1'; b = 'F#5:2 D5:1 B4:1 D5:3 B4:1 A4:1 D5:1 F#5:1 A5:1! E5:3 C#5:1 D5:1.5 E5:.5 F#5:1 B5:1! A5:.5 G5:.5 D5:1 B4:2 G4:1 B4:1 E5:1 G5:1 E5:2 D5:2'
    M.canta('violino', 16, a, .6, .55, -.1); colcha(M, cordas, 48, B, 4, 54, 74, 4, .4, .6); M.canta('voz', 48, b, .5, .75, .1); M.canta('violino', 80, a, .62, .5, -.2, 1); M.canta('trompa', 80, a, .5, .5, .2); colcha(M, cordas, 80, A + B, 4, 54, 76, 4, .5, .65); colcha(M, coro, 80, A + B, 4, 57, 78, 4, .42, .5, vog='a'); M.canta('violino', 112, b, .62, .5, -.15); M.canta('voz', 112, b, .4, .7, .2)
    M.ritmo(48, 144, 1, {'taiko': 'x..o' + 'x.oo', 'timpano': 'X...' * 1}, .55, .4); M.ritmo(80, 144, .5, {'choca': 'oxoxoxox'}, .45); M.b('prato', 80, .8); M.b('sobe', 75.8, .7); M.canta('violino', 144, 'A5:4~ B5:2 G5:2 F#5:4 E5:2 D5:2', .4, .7, -.1)
    return M


@musica('m_semnome', 'Antes da Primeira Palavra', 'Um Mundo sem Nome', -18.5)
def _():
    M = Mesa(56, 24 * 4, 'vazio', 26); P = ['Csus2', 'Csus2', 'Am7', 'Am7', 'Fmaj7', 'Fmaj7', 'Gsus4', 'G', 'Csus2', 'Csus2', 'Ebmaj7', 'Ebmaj7', 'Abmaj7', 'Abmaj7', 'Gsus4', 'G', 'Am7', 'Em', 'Fmaj7', 'C', 'Dm7', 'Am7', 'Gsus4', 'Csus2']
    for i, c in enumerate(P): M.n(vidro, i * 4, 3.8, tons(c, 60, 79)[:3], .4, .5, .7); M.n(pad, i * 4, 4, baixo(c, 1) + (12 if baixo(c, 1) < 28 else 0), .5, .7, .4, brilho=520)
    M.dedilha(piano, 0, 'G5:2 D5:2 C5:3 r:1 E5:2 C5:1 B4:1 G4:3 r:1 A4:1.5 C5:.5 E5:2 G5:3 r:1 D5:2 C5:2 B4:3 r:1 G4:1.5 C5:.5 D5:2 G5:3 r:1 Bb5:1.5 G5:.5 F5:1 D5:1 Eb5:3 r:1 C5:1 Eb5:1 G5:2 Eb5:3 r:1 D5:2 C5:2 B4:3 r:1', 1.0, .8, 0, .5)
    M.canta('voz', 64, 'C5:1.5 D5:.5 E5:1 A5:1 G5:1.5 F#5:.5 E5:2 C5:1.5 D5:.5 E5:1 A5:1 G5:4 A5:1.5 G5:.5 F5:1 D5:1 E5:1.5 D5:.5 C5:2 C5:2 D5:2 G4:3 r:1', .55, .9); colcha(M, cordas, 40, P[10:], 4, 55, 76, 4, .26, .6, .6); M.dedilha(piano, 64, 'E4:2 C5:2 B4:2 G4:2 A4:2 E4:2 G4:2 E4:2 F4:2 A4:2 G4:2 E4:2 D4:2 G4:2 G4:3 r:1', .6, .8, 0, .4); M.canta('cello', 32, 'G3:4~ C4:4 Bb3:4 G3:4 Eb4:4 C4:4 D4:4 B3:4', .45, .7, -.1)
    return M


@musica('m_sinos', 'Os Sete Toques', 'Campanário do Vazio', -16.5)
def _():
    M = Mesa(88, 36 * 4, 'catedral', 27); P = ['Gm', 'Eb', 'Cm', 'Dm', 'Gm', 'Bb', 'Eb', 'Dm']; roda = ['G4', 'F4', 'Eb4', 'D4', 'C4', 'Bb3', 'G3']; ordem = [0, 1, 2, 3, 4, 5, 6]
    for v in range(144 // 7):   # os sete sinos trocando de lugar a cada volta, como se toca de verdade numa torre
        for i, o in enumerate(ordem): M.n(tubular, v * 7 + i, 1, roda[o], .5 if i else .62, .5, .55)
        k = v % 2
        for i in range(k, 6, 2): ordem[i], ordem[i + 1] = ordem[i + 1], ordem[i]
    T = P[:4] + P + P + P + P; baixos(M, orgao, 16, T[4:], 4, [(0, 4, 0)], 2, .5, .8, .4); colcha(M, orgao, 48, P + P + P, 4, 50, 70, 3, .3, .6, .5); a = 'G4:1.5 A4:.5 Bb4:1 D5:1 Eb5:1.5! D5:.5 Bb4:2 C5:1 Bb4:1 G4:1 Eb4:1 F4:2 A4:2 Bb4:1.5 C5:.5 D5:1 G5:1! F5:1.5 D5:.5 Bb4:2 G4:1 Bb4:1 Eb5:1 G5:1 F5:3 r:1'
    M.canta('trompa', 48, a, .7, .6, -.2, -1); colcha(M, coro, 48, P, 4, 48, 67, 4, .45, .55, vog='o'); M.canta('voz', 80, a, .5, .75, .15); colcha(M, cordas, 80, P, 4, 55, 75, 4, .44, .6); M.canta('trompa', 112, a, .7, .55, -.25); M.canta('violino', 112, a, .55, .5, .25); colcha(M, coro, 112, P, 4, 55, 76, 4, .62, .6, vog='a'); colcha(M, cordas, 112, P, 4, 58, 79, 4, .5, .55); M.ritmo(48, 144, .5, {'timpano': 'X.....x.' + 'X...x.x.', 'taikao': 'X...............'}, .75, .4); M.b('prato', 112, .9); M.b('gongo', 80, .8)
    for i in range(0, 144, 16): M.n(sino, i, 6, 'G2', .85, .75, .6)
    return M


@musica('m_cinzas', 'O que Sobrou da Cidade', 'Cidade das Cinzas', -17)
def _():
    M = Mesa(66, 26 * 4, 'caverna', 28); P = ['Dm', 'Bb', 'Gm', 'A', 'Dm', 'F', 'Gm', 'A']; T = ['Dm', 'Dm'] + P + P + P; a = 'A4:3 Bb4:.5 A4:.5 F4:2 D4:2 G4:1.5 A4:.5 Bb4:1 D5:1! C#5:2 A4:2 D5:2 E5:.5 F5:.5 E5:1 C5:2.5 A4:.5 F4:1 G4:1 Bb4:.5 A4:.5 G4:1 D4:1 E4:3 r:1'
    bordao(M, 0, T, 4, 'D2', .6, .8, .25, 520)
    M.canta('oboe', 8, a, .72, .65, .05); M.canta('oboe', 40, a, .6, .65, .2); M.canta('cello', 40, 'D3:4 F3:3 D3:1 G3:4 E3:2 A3:2 F3:2 A3:2 A3:2 C4:2 Bb3:2 G3:2 A3:3 r:1', .65, .5, -.2); colcha(M, cordas, 40, P, 4, 50, 70, 4, .34, .6, trem=6.5); M.canta('violino', 72, a, .6, .6, -.15); M.canta('oboe', 72, a, .42, .6, .25, 0); colcha(M, coro, 72, P, 4, 50, 70, 4, .5, .6, vog='o'); colcha(M, cordas, 72, P, 4, 53, 74, 4, .46, .6)
    M.ritmo(8, 104, .5, {'taikao': 'X.......', 'taiko': '...o..x.' + '......xo'}, .7, .5); M.ritmo(40, 104, .25, {'ka': '..............o.', 'osso': '......o.........'}, .5, .6); M.b('gongo', 72, .8); M.b('gongo', 0, .5)
    return M


@musica('m_trono', 'O Rei que Restou', 'Trono do Rei do Vazio', -16, grave_=1.5)
def _():
    M = Mesa(74, 32 * 4, 'catedral', 29); P = ['C#m', 'A', 'F#m', 'G#', 'C#m', 'E', 'F#m', 'G#']; B = ['A', 'B', 'G#m', 'C#m', 'F#m', 'D', 'G#sus4', 'G#']; a = 'C#4:1.5 D#4:.5 E4:1 G#4:1 A4:1.5! G#4:.5 E4:2 F#4:1 E4:1 C#4:1 F#4:1 G#4:3 r:1 C#4:1.5 D#4:.5 E4:1 G#4:1 B4:1.5! A4:.5 G#4:2 A4:1 G#4:.5 F#4:.5 E4:1 F#4:1 G#4:3 r:1'
    T = P[:4] + P + B + P + P[:4]; baixos(M, orgao, 0, T, 4, [(0, 4, 0)], 1, .55, .75, .35); baixos(M, orgao, 0, T, 4, [(0, 4, 0)], 2, .5, .6, .35); colcha(M, orgao, 0, T, 4, 49, 70, 4, .34, .6, .5); M.ritmo(0, 128, 1, {'timpano': 'X..x' + 'X.xx'}, .8, .4); M.ritmo(16, 128, 4, {'taikao': 'X'}, .8, .4)
    M.dedilha(metais, 16, a, .75, .5, 0, .78); M.dedilha(metais, 16, a, .5, .5, -1, .7); colcha(M, coro, 16, P, 4, 49, 68, 4, .5, .6, vog='o'); M.canta('voz', 48, 'E5:2 C#5:2 D#5:2 F#5:2! D#5:2 B4:2 E5:3 r:1 C#5:1.5 E5:.5 A5:2! F#5:2 D5:2 C#5:2 D#5:2 C5:2 D#5:2', .5, .8, .05); colcha(M, cordas, 48, B, 4, 56, 76, 4, .46, .65); arp(M, harpa, 48, B, 4, [0, 1, 2, 3, 4, 3, 2, 1], 49, 80, .45, .5, .45)
    M.dedilha(metais, 80, a, .8, .5, 0, .92); M.dedilha(metais, 80, a, .55, .5, -1, .85); colcha(M, coro, 80, P, 4, 56, 78, 4, .78, .7, vog='a'); colcha(M, cordas, 80, P, 4, 61, 82, 4, .62, .55); M.b('prato', 80, 1); M.b('gongo', 80, .9); M.b('gongo', 16, .6); M.b('sobe', 77, .9); M.ritmo(80, 112, .25, {'taiko': 'X..x..x.X...x.xx'}, .6, .35)
    return M
