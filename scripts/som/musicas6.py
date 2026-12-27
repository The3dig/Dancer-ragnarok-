"""O último lugar que repetia música (27/12, item 6 da FILA: "Som em todos os lugares"): o Topo da Torre tocava a mesma da Torre. Ver musicas.py."""
from musicas import *
from musicas3 import motor
LISTA = {}


def musica(nome, titulo, onde, volume=-16.5, **k):
    def d(f): LISTA[nome] = (f, titulo, onde, volume, k); return f
    return d


@musica('m_topo', 'Acima, só o Silêncio', 'Topo da Torre do Cisma', -16.3, ar=3.4, grave_=1.0, tambor=-11, fundo=-12)
def _():
    """Fá menor, o tom da Torre, mas a céu aberto. O Tema dos Irmãos é cantado com um buraco: onde devia vir a quarta nota há uma pausa
    (é lá que o Primeiro Silêncio paira). Só quando todos tocam juntos a nota aparece; no fim o buraco volta."""
    M = Mesa(84, 36 * 4, 'catedral', 127); t = lambda i: i * 4
    I = ['Fm9', 'Dbmaj7', 'Fm9', 'C7sus4']; A = ['Fm', 'Eb/G', 'Db', 'Ab/C', 'Bbm', 'Fm/Ab', 'Gb', 'C7']; B = ['Db', 'Eb', 'Fm', 'Cm', 'Db', 'Bbm7', 'Gm7b5', 'C7']; F = ['Fm', 'Eb/G', 'Dbmaj7', 'Ab/C', 'Bbm7', 'Fm/Ab', 'C7sus4', 'C7']
    P = I + A + B + A + F      # 0 o vento · 4 a voz com o buraco · 12 as cordas procuram · 20 todos, a nota aparece · 28 o buraco volta
    a = 'F4:1! G4:1 Ab4:1 r:1 Bb4:2 Ab4:1 G4:1 F4:1 G4:1 Ab4:1 r:1 C5:3 r:1 Db5:1.5! C5:.5 Db5:1 r:1 C5:1.5 Bb4:.5 Ab4:2 Bb4:1 Db5:1 Gb4:2 G4:2 E4:1 r:1'
    b = 'Ab5:2! Bb5:1 Ab5:1 G5:2 Bb4:2 C5:1.5 Bb4:.5 Ab4:1 F4:1 G4:3 r:1 F5:2! Eb5:1 Db5:1 Db5:1 F5:1 Ab5:2 Bb5:2! Ab5:1 F5:1 E5:3 r:1'
    c = 'F4:1! G4:1 Ab4:1 C5:1! Bb4:2 Ab4:1 G4:1 F4:1 G4:1 Ab4:1 Db5:1! C5:3 r:1 Db5:1.5! C5:.5 Db5:1 F5:1 Ab5:1.5! G5:.5 F5:1 C5:1 Db5:1 Gb5:1 Bb5:1.5! Ab5:.5 G5:3 r:1'
    f = 'F5:1 G5:1 Ab5:1 r:1 Bb5:2 Ab5:1 G5:1 F5:1 G5:1 Ab5:1 r:1 C6:3 r:1 Db5:1 C5:1 Bb4:1 r:1 C5:2 Ab4:2 F4:1 G4:1 Bb4:2 G4:3 r:1'
    # o vento: vidro lá no alto, um chão que mal se move, um sino de longe
    arp(M, vidro, 0, I + A, 4, [2, None, 4, None, 5, None, 3, None], 68, 92, .32, .6, .8, cel=1, dur=3); arp(M, vidro, t(28), F, 4, [2, None, 4, None, 5, None, 3, None], 68, 92, .3, .6, .8, cel=1, dur=3); bordao(M, 0, P, 4, 'F1', .5, .8, .3, 420)
    for i in (0, 4, 12, 20, 28): M.n(sino, t(i), 7, 'F3', .6, .75, .85)
    # a voz, sozinha com o buraco; a harpa só responde
    M.canta('voz', t(4), a, .85, .8, .05, 0, .72); arp(M, harpa, t(4), A, 4, [None, None, None, 2, None, 4, 3, 5], 53, 82, .42, .8, .5); colcha(M, cordas, t(8), A[4:], 4, 53, 72, 4, .3, .55)
    # as cordas procuram a nota
    M.canta('violino', t(12), b, .72, .5, .22); M.canta('cello', t(12), 'Db3:4 Eb3:4 F3:4 Eb3:4 F3:4 Db3:4 Bb2:4 C3:3 r:1', .55, .5, -.2); colcha(M, cordas, t(12), B, 4, 52, 73, 4, .4, .6); arp(M, harpa, t(12), B, 4, [0, 2, 4, 3, 5, 4, 3, 2], 45, 77, .42, .8, .45); colcha(M, coro, t(16), B[4:], 4, 50, 69, 4, .4, .75, vog='u'); M.ritmo(t(12), t(20), 1, {'taikao': 'x.......' + 'x...x...', 'timpano': '......xx'}, .7, .55); M.b('sobe', t(20) - 4, 1)
    # todos juntos: aqui a quarta nota aparece
    M.b('prato', t(20), 1); M.b('gongo', t(20), .8); M.b('prato', t(24), .8); M.ritmo(t(20), t(28), .5, {'taiko': 'X..x..x.' + 'X..x.xxx', 'taikao': 'X.......', 'caixa': '....o...' + '....o.oo'}, .85, .45); motor(M, stacc, t(20), A, 4, ['X0', 7, 12, 7, 0, 7, 12, 7], .5, 2, .5, corpo='cello'); baixos(M, cordas, t(20), A, 4, [(0, 1.9, 0), (2, 1.9, 0)], 1, .6, .8, .2, corpo='baixo')
    M.canta('trompa', t(20), c, .88, .55, -.2); M.dedilha(metais, t(20), c, .42, .5, 0, .75, corpo='trompete'); M.canta('violino', t(20), c, .58, .45, .28, 1); colcha(M, coro, t(20), A, 4, 53, 77, 4, .7, .85, vog='a'); colcha(M, metais, t(20), A, 4, 41, 61, 3, .48, .55, corpo='trombone'); colcha(M, cordas, t(20), A, 4, 53, 80, 4, .4, .55)
    [M.b('timpano', t(28) - 3 + q * .5, .5 + q * .07, .75) for q in range(6)]
    # e o buraco volta: celesta e piano, longe um do outro
    M.b('baque', t(28), .85, 1, .6); M.dedilha(piano, t(28), f, .8, .6, -1, .5); M.dedilha(celesta, t(28), f, .45, .7, 0, .5); colcha(M, cordas, t(28), F, 4, 53, 72, 4, .28, .6); M.canta('voz', t(30), 'F5:4 Eb5:4 Db5:4 C5:4 Bb4:4 G4:3 r:1', .4, .9, .1, 0, .55)
    return M
