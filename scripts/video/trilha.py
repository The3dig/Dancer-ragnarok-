"""Trilha dos vídeos (24/12), com os cortes marcados. 120 por minuto: cada tempo é meio segundo.
   python3 scripts/video/trilha.py trailer|abertura saida.wav
O tema é o mesmo da tela de entrada (t_reino, o Tema dos Irmãos); os golpes usam os sons das habilidades do próprio jogo."""
import os, sys, subprocess
import numpy as np
from scipy import signal
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'som'); sys.path.insert(0, S)
from musicas import *
from musicas3 import motor, golpes
import orquestra as O

def seq(f, M, inst, ini, prog, **k):
    """acordes de durações diferentes: prog = [(acorde, tempos)]"""
    b = ini
    for c, d in prog: f(M, inst, b, [c], d, **k); b += d
    return b


def trailer():
    M = Mesa(120, 140, 'catedral', 95); t = lambda s: s * 2            # segundos → tempos
    # ---- 0 a 8,5 s: o Reino inteiro. Um piano e o Tema dos Irmãos
    bordao(M, 0, ['Dm'] * 5, 4, 'D1', .35, .8, .3, 420); M.n(sino, 0, 6, 'D3', .5, .8, .8); M.dedilha(piano, 2, 'D5:1 E5:1 F5:1 A5:1 G5:2 F5:1 E5:1 D5:1 E5:1 F5:1 Bb5:1 A5:3', 1.0, .5, 0, .6); seq(lambda M, i, b, p, c, **k: arp(M, i, b, p, c, [0, 2, 4, 3, 5, 4, 3, 2], 43, 74, **k), M, harpa, 2, [('Dm', 4), ('C/E', 4), ('Bbmaj7', 4), ('F/A', 3)], v=.40, vol=.8, eco=.5)
    colcha(M, cordas, 2, ['Dm', 'C/E', 'Bbmaj7', 'F/A'], 3.75, 53, 72, 4, .30, .6); M.canta('cello', 10, 'D3:3.5 C3:3.5', .6, .5, -.15); M.b('sobe', 12.4, 1)
    # ---- 8,5 s: o céu se abre
    M.b('baque', 17, 1); M.b('gongo', 17, .9); M.b('prato', 17, .9); M.b('taikao', 17, 1); golpes(M, cordas, 17, [(0, 'Ebmaj7')], 1.0, 1, .5, 1.4); colcha(M, cordas, 18, ['Ebmaj7', 'A7'], 5, 46, 70, 4, .42, .75, trem=11); colcha(M, coro, 17, ['Ebmaj7', 'Dm/A'], 5.5, 46, 67, 4, .62, .9, vog='o'); M.canta('cello', 23, 'Bb3:1.5! A3:.5 G3:1 E3:1 C#3:1', .8, .5, -.1); M.b('taikao', 20, .8); M.b('taikao', 23, .8); [M.b('timpano', 26 + q * .25, .4 + q * .07, .8) for q in range(8)]
    # ---- 14 s: a Escuridão, um golpe para cada nome (3 tempos cada) e todos juntos
    for i, c in enumerate(('Dm', 'Bb', 'Gm')): b = 28 + 3 * i; M.b('taikao', b, 1); M.b('taiko', b, .9); M.b('taiko', b + 1.5, .6); M.b('taiko', b + 2, .6); M.b('taiko', b + 2.5, .7); golpes(M, cordas, b, [(0, c)], .8, .7, .4, .8); motor(M, stacc, b, [c], 3, ['X0', 0, 12, 0, 7, 0], .5, 1, .7, 1, .2, corpo='cello')
    M.dedilha(metais, 28, 'D3:1.5! F3:1.5 D3:1.5! Bb3:1.5 G3:1.5! Bb3:1.5', .7, .5, 0, .85, corpo='trombone'); M.b('gongo', 37, .8); M.b('prato', 37, .8); M.b('baque', 37, .9); golpes(M, cordas, 37, [(0, 'Dm')], 1, .9, .5, 1.5); colcha(M, coro, 37, ['Dm'], 5, 43, 65, 4, .85, .9, vog='o'); colcha(M, metais, 37, ['Dm'], 4.4, 38, 58, 3, .75, .6, corpo='trombone'); motor(M, stacc, 37, ['Dm'], 5, ['X0', 7, 12, 7], .5, 1, .6, 1, .2, corpo='cello'); M.b('sobe', 37.2, .9)
    # ---- 21 s: a Luz, o mesmo tema em maior
    for i, c in enumerate(('F', 'C/E', 'Bb')): b = 42 + 3 * i; M.b('prato', b, .45); M.b('taiko', b, .9); M.b('timpano', b, .8); M.b('taiko', b + 2, .6); M.n(tubular, b, 3, ('F4', 'G4', 'Bb4')[i], .7, .8, .5); arp(M, harpa, b, [c], 3, [0, 2, 4, 5, 4, 2], 53, 84, .6, .9, .4); colcha(M, cordas, b, [c], 3, 55, 77, 4, .5, .7)
    M.canta('trompa', 42, 'F3:1! G3:1 A3:1 C4:1.5! Bb3:.5 G3:1 F3:1 G3:1 A3:1', .85, .55, -.2); M.canta('violino', 42, 'F4:1! G4:1 A4:1 C5:1.5! Bb4:.5 G4:1 F4:1 G4:1 A4:1', .6, .5, .25, 1); M.b('prato', 51, .9); M.b('baque', 51, .8); M.canta('trompa', 51, 'C4:4! r:1', .95, .6, -.2); M.dedilha(metais, 51, 'F4:1.5! A4:.5 C5:3', .7, .5, 0, .85, corpo='trompete'); colcha(M, coro, 51, ['F'], 5, 55, 79, 4, .85, .9, vog='a'); colcha(M, cordas, 51, ['F'], 5, 53, 80, 4, .6, .7); M.b('sobe', 51.2, 1)
    # ---- 28 s: o mundo; o tema inteiro nas cordas
    W = [('Dm', 4), ('C/E', 4), ('Bb', 4), ('F/A', 4), ('Gm', 4)]; M.b('prato', 56, .9); M.ritmo(56, 76, .5, {'taiko': 'X..x..x.' + 'X..x..xx', 'ka': '..o..o.o', 'caixa': '....o...'}, .9, .4); seq(lambda M, i, b, p, c, **k: motor(M, i, b, p, c, ['X0', 7, 12, 7, 0, 7, 12, 7], .5, 2, .6, **k), M, stacc, 56, W, corpo='cello'); seq(lambda M, i, b, p, c, **k: baixos(M, i, b, p, c, [(0, 1.9, 0), (2, 1.9, 0)], 1, .6, .85, .2, **k), M, cordas, 56, W, corpo='baixo')
    m1 = 'D5:1! E5:1 F5:1 A5:1! G5:2 F5:1 E5:1 D5:1! E5:1 F5:1 Bb5:1! A5:3 r:1 Bb5:1.5! A5:.5 Bb5:1 D6:1'; M.canta('violino', 56, m1, .75, .5, .2); M.canta('trompa', 56, m1, .75, .55, -.2, -1); colcha(M, cordas, 56, [c for c, _ in W], 4, 53, 74, 4, .45, .6); colcha(M, coro, 64, ['Bb', 'F/A', 'Gm'], 4, 53, 72, 4, .5, .8, vog='a'); arp(M, harpa, 56, [c for c, _ in W], 4, [0, 2, 4, 5, 4, 2, 4, 2], 50, 81, .45, .7, .4); M.b('sobe', 71.3, 1)
    # ---- 38 s: a luta, uma terça acima
    D = ['Fm', 'Eb/G', 'Dbmaj7', 'Ab/C', 'Bbm', 'Fm/Ab']; m2 = 'F4:1! G4:1 Ab4:1 C5:1! Bb4:2 Ab4:1 G4:1 F4:1! G4:1 Ab4:1 Db5:1! C5:3 r:1 Db5:1.5! C5:.5 Db5:1 F5:1 Eb5:1.5 C5:.5 Ab4:2'; M.b('prato', 76, 1); M.b('gongo', 76, .7); M.b('baque', 76, .8); M.ritmo(76, 100, .5, {'taiko': 'X.xXx.X.' + 'X.xXx.XX', 'taikao': 'X...X...', 'caixa': '..o..o.o' + '..o..ooo', 'ka': 'oooooooo'}, 1.0, .4)
    motor(M, stacc, 76, D, 4, ['X0', 0, 12, 0, 'X7', 0, 12, 7], .5, 1, .7, 1, .2, corpo='cello'); baixos(M, cordas, 76, D, 4, [(0, .9, 0), (1, .9, 0), (2, .9, 0), (3, .9, 0)], 1, .65, .85, .2, corpo='baixo'); M.canta('trompa', 76, m2, .95, .55, -.2); M.dedilha(metais, 76, m2, .65, .5, 0, .85, corpo='trompete'); M.canta('violino', 76, m2, .7, .45, .28, 1); colcha(M, coro, 76, D, 4, 55, 79, 4, .85, .9, vog='a'); colcha(M, metais, 76, D, 4, 40, 61, 3, .6, .55, corpo='trombone'); arp(M, cordas, 76, D, 4, [3, 4, 5, 6, 5, 4, 3, 4], 60, 89, .4, .45, .35, cel=.25, dur=.4, atq=.012, sol=.08)
    for b in (79, 82, 85, 88, 92, 95, 97, 100): M.b('prato', b, .55); M.b('taikao', b, .9)
    # subida até o Rei do Vazio (51 s)
    M.b('sobe', 97.4, 1); M.b('baque', 102, 1); M.b('gongo', 102, 1); M.b('prato', 102, 1); golpes(M, cordas, 102, [(0, 'Gb'), (3, 'C7')], 1, 1, .5, 1.6); colcha(M, coro, 102, ['Gb', 'C7'], 2.5, 52, 79, 4, 1.0, 1, vog='o'); colcha(M, metais, 102, ['Gb', 'C7'], 2.5, 38, 60, 3, .85, .6, corpo='trombone'); colcha(M, cordas, 100, ['Bbm'], 2, 55, 82, 4, .6, .7, trem=12); [M.b('timpano', 105 + q * .25, .5 + q * .06, .9) for q in range(8)]
    # ---- 53,5 s: silêncio. "Talvez seja impossível dizer quem era o herói."
    M.n(sino, 107, 7, 'D3', .8, .9, .8); bordao(M, 107, ['Dm'] * 2, 4, 'D1', .4, .8, .4, 380); M.dedilha(piano, 107.5, 'D5:1 E5:1 F5:1 A5:1.5 G5:2 E5:1', .95, .55, 0, .5); M.canta('voz', 111, 'A4:2 C#5:2', .5, .85, .1, 0, .6); M.b('sobe', 110.4, 1)
    # ---- 57,5 s: o nome. Ré maior, tudo
    M.b('baque', 115, 1); M.b('gongo', 115, 1); M.b('prato', 115, 1); M.b('taikao', 115, 1); M.ritmo(115, 123, .5, {'taiko': 'X..x..x.', 'taikao': 'X...X...'}, .9, .5); fim = 'D4:1! E4:1 F#4:1 A4:1! D5:5'; M.canta('trompa', 115, fim, 1.0, .6, -.2); M.dedilha(metais, 115, fim, .7, .55, 0, .9, corpo='trompete'); M.canta('violino', 115, fim, .8, .5, .25, 1); colcha(M, coro, 115, ['D', 'D'], 4.5, 54, 81, 5, .95, 1, vog='a'); colcha(M, cordas, 115, ['D', 'D'], 4.5, 50, 81, 5, .6, .75); colcha(M, metais, 115, ['D', 'D'], 4.5, 38, 62, 3, .7, .6, corpo='trombone'); M.b('prato', 119, .8); M.b('timpano', 119, 1); M.n(tubular, 119, 5, 'D4', .9, 1, .8); M.dedilha(piano, 122, 'A5:1 D6:3', .7, .7, 0, .5); M.n(sino, 124, 7, 'D3', .5, .8, .8)
    return M, 65.5, [(8.5, 't_juizo', .8, .75), (14.0, 'k_rugido', .85, .9), (15.5, 's_espelho', .6, 1), (17.0, 'm_lamina', .7, 1), (18.5, 'k_fim', .6, .8), (21.0, 't_escudo', .7, 1), (22.5, 'l_cristal', .6, 1), (24.0, 'e_porta', .6, 1), (25.5, 't_sol', .6, 1), (38.1, 'k_espinhos', .7, .9), (38.4, 'k_baque', .7, .9), (39.6, 'l_fim', .5, 1), (41.2, 't_crava', .7, .8), (42.7, 'm_fim', .55, 1), (44.35, 'k_furia', .7, .9), (44.75, 'k_rugido', .8, .85), (46.2, 't_juizo', .6, 1), (47.6, 'e_fim', .5, 1), (48.6, 'k_baque', .7, .8), (50.1, 's_fim', .6, 1), (51.0, 'k_rugido', 1.0, .7)]


def abertura():
    """33 s: a Essência (0), os irmãos (3,5), cada um (7,5 e 9,5), o céu se abre (11,5), depois (15), o cristal (18), Escuridão (22,5), Luz (25,5), o nome (28,5)"""
    M = Mesa(120, 76, 'catedral', 96); bordao(M, 0, ['Dm'] * 5, 4, 'D1', .32, .8, .3, 420); M.n(sino, 0, 6, 'D3', .5, .8, .8); M.dedilha(piano, .5, 'D5:1 E5:1 F5:1 A5:1 G5:2 F5:1 E5:1 D5:1 E5:1 F5:1 Bb5:1 A5:2.5', 1.0, .52, 0, .6)
    seq(lambda M, i, b, p, c, **k: arp(M, i, b, p, c, [0, 2, 4, 3, 5, 4, 3, 2], 43, 74, **k), M, harpa, .5, [('Dm', 4), ('C/E', 4), ('Bbmaj7', 4), ('F/A', 2.5)], v=.40, vol=.8, eco=.5); colcha(M, cordas, .5, ['Dm', 'C/E', 'Bbmaj7', 'F/A'], 3.6, 53, 72, 4, .30, .6); M.canta('voz', 7, 'A4:2 Bb4:2 A4:2 F4:2', .45, .7, .1, 0, .6)
    # cada irmão com a sua cor: Thornox em maior, Kravenox a mesma frase em menor e mais grave
    M.canta('trompa', 15, 'F3:1! A3:1 C4:2', .85, .6, -.2); colcha(M, cordas, 15, ['F'], 4, 53, 76, 4, .5, .7); M.n(tubular, 15, 4, 'F4', .7, .8, .5); arp(M, harpa, 15, ['F'], 4, [0, 2, 4, 5, 4, 2], 53, 84, .5, .9, .4)
    M.canta('cello', 19, 'D2:1! F2:1 Ab2:2', .95, .6, .15); M.dedilha(metais, 19, 'D3:1! F3:1 Ab3:2', .6, .5, 0, .9, corpo='trombone'); colcha(M, cordas, 19, ['Dm'], 4, 38, 60, 4, .5, .8, trem=11); M.b('taiko', 19, .8); M.b('taiko', 21, .7); M.b('sobe', 20.2, 1)
    # o céu se abre
    M.b('baque', 23, 1); M.b('gongo', 23, .9); M.b('prato', 23, .9); M.b('taikao', 23, 1); golpes(M, cordas, 23, [(0, 'Ebmaj7')], 1, 1, .5, 1.4); colcha(M, cordas, 24, ['Ebmaj7'], 6, 46, 72, 4, .45, .8, trem=11); colcha(M, coro, 23, ['Ebmaj7'], 6.5, 46, 70, 4, .8, .95, vog='o'); motor(M, stacc, 23, ['Ebmaj7'], 7, ['X0', 7, 12, 7], .5, 1, .6, 1, .2, corpo='cello'); M.b('taikao', 26, .8); M.b('taikao', 28, .8); M.b('taiko', 29, .8); M.b('taiko', 29.5, .8)
    M.b('baque', 30, .7); colcha(M, cordas, 30, ['Bb', 'A7'], 3, 43, 65, 4, .38, .75); M.canta('voz', 30, 'D5:2 C#5:1 A4:3', .55, .8, .1, 0, .6); M.canta('cello', 30, 'Bb2:3 A2:3', .6, .5, -.15)
    # o cristal: um coração que acelera
    bordao(M, 36, ['Dm'] * 3, 3, 'D1', .6, 1.0, .4, 300); colcha(M, cordas, 36, ['Dm'], 9, 38, 58, 4, .3, .7, trem=9)
    for b, v in ((36.5, .55), (37, .35), (38.5, .6), (39, .4), (40.5, .7), (41, .45), (42.25, .8), (42.6, .5), (43.5, .9), (43.8, .6), (44.4, 1)): M.b('baque', b, v)
    M.b('sobe', 42.5, 1); [M.b('timpano', 43 + q * .25, .35 + q * .08, .85) for q in range(8)]
    # Escuridão
    M.b('gongo', 45, .9); M.b('prato', 45, .9); M.b('taikao', 45, 1); golpes(M, cordas, 45, [(0, 'Dm'), (3, 'Bb')], 1, .9, .5, .9); colcha(M, coro, 45, ['Dm', 'Gm'], 3, 43, 65, 4, .9, .95, vog='o'); colcha(M, metais, 45, ['Dm', 'Gm'], 2.9, 38, 58, 3, .75, .6, corpo='trombone'); M.canta('trompa', 45, 'D3:1! E3:1 F3:1 A3:2! G3:1', .9, .6, -.2, -1); motor(M, stacc, 45, ['Dm', 'Bb'], 3, ['X0', 0, 12, 0, 7, 0], .5, 1, .7, 1, .2, corpo='cello'); [M.b('taiko', 45 + q, v) for q, v in ((0, 1), (1.5, .6), (2, .6), (3, .9), (4.5, .6), (5, .6), (5.5, .7))]
    # Luz
    M.b('prato', 51, 1); M.b('baque', 51, .7); colcha(M, coro, 51, ['F', 'C'], 3, 55, 79, 4, .9, .95, vog='a'); colcha(M, cordas, 51, ['F', 'C'], 3, 53, 80, 4, .6, .7); M.canta('trompa', 51, 'F3:1! G3:1 A3:1 C4:2! Bb3:1', .95, .6, -.2); M.dedilha(metais, 51, 'F4:1! G4:1 A4:1 C5:2! Bb4:1', .7, .5, 0, .85, corpo='trompete'); arp(M, harpa, 51, ['F', 'C'], 3, [0, 2, 4, 5, 4, 2], 53, 84, .6, .9, .4); M.n(tubular, 51, 3, 'F4', .8, .8, .5); [M.b('taiko', 51 + q, v) for q, v in ((0, .9), (2, .6), (3, .8), (5, .6), (5.5, .7))]; M.b('sobe', 52.3, 1); [M.b('timpano', 55 + q * .25, .4 + q * .07, .9) for q in range(8)]
    # o nome
    M.b('baque', 57, 1); M.b('gongo', 57, 1); M.b('prato', 57, 1); M.b('taikao', 57, 1); fim = 'D4:.75! E4:.75 F#4:.5 A4:1! D5:5'; M.canta('trompa', 57, fim, 1.0, .6, -.2); M.dedilha(metais, 57, fim, .7, .55, 0, .9, corpo='trompete'); M.canta('violino', 57, fim, .8, .5, .25, 1); colcha(M, coro, 57, ['D', 'D'], 4.5, 54, 81, 5, .95, 1, vog='a'); colcha(M, cordas, 57, ['D', 'D'], 4.5, 50, 81, 5, .6, .75); colcha(M, metais, 57, ['D', 'D'], 4.5, 38, 62, 3, .7, .6, corpo='trombone'); M.b('prato', 60, .8); M.b('timpano', 60, 1); M.b('taikao', 60, 1); M.dedilha(piano, 63, 'A5:1 D6:3', .7, .7, 0, .5); M.n(sino, 65, 6, 'D3', .5, .8, .8)
    return M, 34.0, [(11.5, 't_juizo', .8, .75), (18.2, 'k_sombra', .5, .8), (22.5, 'k_rugido', .8, .85), (25.5, 't_sol', .6, 1), (28.5, 't_escudo', .5, .8)]


if __name__ == '__main__':
    qual, sai = sys.argv[1], sys.argv[2]; M, dur, fx = globals()[qual](); z = M.pronto(-14.5, ar=3.0, grave_=1.0, tambor=-10.0, melodia=-3.0); SR = O.SR; n = int(dur * SR); z = z[:, :n].copy() if z.shape[1] >= n else np.pad(z, ((0, 0), (0, n - z.shape[1])))
    import banco as K
    for (seg, nome, vol, tom) in fx:
        y = K.faz(nome, 0); y = signal.resample(y, int(len(y) * SR / 48000 / tom)); i = int(seg * SR); y = y[:max(0, n - i)] * vol * .34; z[0, i:i + len(y)] += y; z[1, i:i + len(y)] += y
    f = int(1.6 * SR); z[:, -f:] *= np.linspace(1, 0, f) ** 1.5; z = np.tanh(z * 1.05) / 1.05; z *= .97 / max(.97, np.abs(z).max())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-ar', '48000', sai], input=z.T.astype(np.float32).tobytes(), check=True); q = [20 * np.log10(np.sqrt((p ** 2).mean()) + 1e-6) for p in np.array_split(z, int(dur / 2), axis=1)]; print(sai, 'dur %.1f' % (z.shape[1] / SR), 'a cada 2 s:', ' '.join('%.0f' % a for a in q))
