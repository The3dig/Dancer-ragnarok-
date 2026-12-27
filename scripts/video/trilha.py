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
    """84,6 s. Tempos (meio segundo cada): Reino 0, céu 22, Escuridão 37 e 49, Luz 57 e 69, mundo 77, luta 101, Rei do Vazio 127, silêncio 132, nome 147"""
    M = Mesa(120, 180, 'catedral', 95)
    # ---- o Reino inteiro: um piano e o Tema dos Irmãos
    R0 = [('Dm', 4), ('C/E', 4), ('Bbmaj7', 4), ('F/A', 4), ('Gm', 3.5)]; bordao(M, 0, ['Dm'] * 6, 3.7, 'D1', .35, .8, .3, 420); M.n(sino, 0, 6, 'D3', .5, .8, .8); M.dedilha(piano, 2, 'D5:1 E5:1 F5:1 A5:1 G5:2 F5:1 E5:1 D5:1 E5:1 F5:1 Bb5:1 A5:3 r:1 Bb5:1 A5:1 G5:1.5', 1.0, .5, 0, .6); seq(lambda M, i, b, p, c, **k: arp(M, i, b, p, c, [0, 2, 4, 3, 5, 4, 3, 2], 43, 74, **k), M, harpa, 2, R0, v=.40, vol=.8, eco=.5)
    seq(lambda M, i, b, p, c, **k: colcha(M, i, b, p, c, 53, 72, 4, **k), M, cordas, 2, R0, v=.30, vol=.6); M.canta('cello', 10, 'D3:4 C3:4 Bb2:3.5', .6, .5, -.15); M.b('sobe', 17.4, 1)
    # ---- o céu se abre
    M.b('baque', 22, 1); M.b('gongo', 22, .9); M.b('prato', 22, .9); M.b('taikao', 22, 1); golpes(M, cordas, 22, [(0, 'Ebmaj7')], 1.0, 1, .5, 1.4); colcha(M, cordas, 23, ['Ebmaj7', 'A7'], 6.8, 46, 70, 4, .42, .75, trem=11); colcha(M, coro, 22, ['Ebmaj7', 'Dm/A'], 7.4, 46, 67, 4, .62, .9, vog='o'); M.canta('cello', 28.5, 'Bb3:2! A3:1 G3:1.5 E3:2 C#3:2', .8, .5, -.1); [M.b('taikao', b, .8) for b in (25, 29, 33)]; [M.b('timpano', 35 + q * .25, .4 + q * .07, .8) for q in range(8)]
    # ---- a Escuridão: um golpe para cada nome e todos juntos
    for i, c in enumerate(('Dm', 'Bb', 'Gm')): b = 37 + 4 * i; M.b('taikao', b, 1); [M.b('taiko', b + q, v) for q, v in ((0, .9), (1.5, .6), (2, .6), (3, .6), (3.5, .7))]; golpes(M, cordas, b, [(0, c)], .8, .7, .4, .8); motor(M, stacc, b, [c], 4, ['X0', 0, 12, 0, 7, 0, 12, 0], .5, 1, .7, 1, .2, corpo='cello')
    M.dedilha(metais, 37, 'D3:1.5! F3:.5 D3:2 D3:1.5! Bb3:.5 D3:2 G3:1.5! Bb3:.5 G3:2', .7, .5, 0, .85, corpo='trombone'); M.b('gongo', 49, .8); M.b('prato', 49, .8); M.b('baque', 49, .9); golpes(M, cordas, 49, [(0, 'Dm'), (4, 'Bb')], 1, .9, .5, 1.5); colcha(M, coro, 49, ['Dm', 'Bb'], 4, 43, 65, 4, .85, .9, vog='o'); colcha(M, metais, 49, ['Dm', 'Bb'], 3.9, 38, 58, 3, .75, .6, corpo='trombone'); motor(M, stacc, 49, ['Dm', 'Bb'], 4, ['X0', 7, 12, 7], .5, 1, .6, 1, .2, corpo='cello'); M.canta('trompa', 49, 'D3:1! E3:1 F3:1 A3:1! G3:2 F3:1 E3:1', .85, .55, -.2, -1); [M.b('taiko', 49 + q, v) for q, v in ((0, .9), (1.5, .6), (2, .6), (4, .9), (5.5, .6), (6, .6), (7, .7), (7.5, .8))]; M.b('sobe', 52.4, 1)
    # ---- a Luz: o mesmo tema em maior
    for i, c in enumerate(('F', 'C/E', 'Bb')): b = 57 + 4 * i; M.b('prato', b, .45); M.b('taiko', b, .9); M.b('timpano', b, .8); M.b('taiko', b + 2, .6); M.b('taiko', b + 3, .5); M.n(tubular, b, 4, ('F4', 'G4', 'Bb4')[i], .7, .8, .5); arp(M, harpa, b, [c], 4, [0, 2, 4, 5, 4, 2], 53, 84, .6, .9, .4); colcha(M, cordas, b, [c], 4, 55, 77, 4, .5, .7)
    luz = '{0}4:1! G4:1 A4:1 C5:1 C5:1.5! Bb4:.5 G4:1 E4:1 F4:1 G4:1 A4:1 Bb4:1'.format('F'); M.canta('trompa', 57, luz, .85, .55, -.2, -1); M.canta('violino', 57, luz, .6, .5, .25, 1); M.b('prato', 69, .9); M.b('baque', 69, .8); M.canta('trompa', 69, 'C4:2! D4:1 E4:1 F4:4', .95, .6, -.2); M.dedilha(metais, 69, 'F4:1.5! A4:.5 C5:2 Bb4:1 C5:3', .7, .5, 0, .85, corpo='trompete'); colcha(M, coro, 69, ['F', 'C/E'], 4, 55, 79, 4, .85, .9, vog='a'); colcha(M, cordas, 69, ['F', 'C/E'], 4, 53, 80, 4, .6, .7); arp(M, harpa, 69, ['F', 'C/E'], 4, [0, 2, 4, 5, 4, 2, 4, 2], 53, 84, .5, .8, .4); M.b('sobe', 72.4, 1)
    # ---- o mundo: o tema inteiro nas cordas
    W = [('Dm', 4), ('C/E', 4), ('Bb', 4), ('F/A', 4), ('Gm', 4), ('A', 4)]; M.b('prato', 77, .9); M.ritmo(77, 101, .5, {'taiko': 'X..x..x.' + 'X..x..xx', 'ka': '..o..o.o', 'caixa': '....o...'}, .9, .4); seq(lambda M, i, b, p, c, **k: motor(M, i, b, p, c, ['X0', 7, 12, 7, 0, 7, 12, 7], .5, 2, .6, **k), M, stacc, 77, W, corpo='cello'); seq(lambda M, i, b, p, c, **k: baixos(M, i, b, p, c, [(0, 1.9, 0), (2, 1.9, 0)], 1, .6, .85, .2, **k), M, cordas, 77, W, corpo='baixo')
    m1 = 'D5:1! E5:1 F5:1 A5:1! G5:2 F5:1 E5:1 D5:1! E5:1 F5:1 Bb5:1! A5:3 r:1 Bb5:1.5! A5:.5 Bb5:1 D6:1 C#6:2! A5:2'; M.canta('violino', 77, m1, .75, .5, .2); M.canta('trompa', 77, m1, .75, .55, -.2, -1); colcha(M, cordas, 77, [c for c, _ in W], 4, 53, 74, 4, .45, .6); colcha(M, coro, 85, ['Bb', 'F/A', 'Gm', 'A'], 4, 53, 72, 4, .5, .8, vog='a'); arp(M, harpa, 77, [c for c, _ in W], 4, [0, 2, 4, 5, 4, 2, 4, 2], 50, 81, .45, .7, .4); M.b('sobe', 96.4, 1)
    # ---- a luta, uma terça acima
    D = ['Fm', 'Eb/G', 'Dbmaj7', 'Ab/C', 'Bbm', 'Fm/Ab']; m2 = 'F4:1! G4:1 Ab4:1 C5:1! Bb4:2 Ab4:1 G4:1 F4:1! G4:1 Ab4:1 Db5:1! C5:3 r:1 Db5:1.5! C5:.5 Db5:1 F5:1 Eb5:1.5 C5:.5 Ab4:2 C5:1! G5:1'; M.b('prato', 101, 1); M.b('gongo', 101, .7); M.b('baque', 101, .8); M.ritmo(101, 125, .5, {'taiko': 'X.xXx.X.' + 'X.xXx.XX', 'taikao': 'X...X...', 'caixa': '..o..o.o' + '..o..ooo', 'ka': 'oooooooo'}, 1.0, .4)
    motor(M, stacc, 101, D, 4, ['X0', 0, 12, 0, 'X7', 0, 12, 7], .5, 1, .7, 1, .2, corpo='cello'); baixos(M, cordas, 101, D, 4, [(0, .9, 0), (1, .9, 0), (2, .9, 0), (3, .9, 0)], 1, .65, .85, .2, corpo='baixo'); M.canta('trompa', 101, m2, .95, .55, -.2); M.dedilha(metais, 101, m2, .65, .5, 0, .85, corpo='trompete'); M.canta('violino', 101, m2, .7, .45, .28, 1); colcha(M, coro, 101, D, 4, 55, 79, 4, .85, .9, vog='a'); colcha(M, metais, 101, D, 4, 40, 61, 3, .6, .55, corpo='trombone'); arp(M, cordas, 101, D, 4, [3, 4, 5, 6, 5, 4, 3, 4], 60, 89, .4, .45, .35, cel=.25, dur=.4, atq=.012, sol=.08)
    for b in (104, 107, 110, 114, 118, 121, 124): M.b('prato', b, .55); M.b('taikao', b, .9)
    colcha(M, cordas, 125, ['C7'], 2, 55, 82, 4, .6, .7, trem=12); colcha(M, coro, 125, ['C7'], 2, 55, 79, 4, .9, .9, vog='a'); M.b('sobe', 122.4, 1); [M.b('timpano', 125 + q * .25, .5 + q * .06, .9) for q in range(8)]
    M.b('baque', 127, 1); M.b('gongo', 127, 1); M.b('prato', 127, 1); golpes(M, cordas, 127, [(0, 'Gb'), (3, 'C7')], 1, 1, .5, 1.6); colcha(M, coro, 127, ['Gb', 'C7'], 2.5, 52, 79, 4, 1.0, 1, vog='o'); colcha(M, metais, 127, ['Gb', 'C7'], 2.5, 38, 60, 3, .85, .6, corpo='trombone'); [M.b('timpano', 130 + q * .25, .5 + q * .06, .9) for q in range(8)]
    # ---- silêncio: "Talvez seja impossível dizer quem era o herói. E quem era o monstro."
    M.n(sino, 132, 7, 'D3', .8, .9, .8); bordao(M, 132, ['Dm'] * 4, 3.7, 'D1', .4, .8, .4, 380); M.dedilha(piano, 132.5, 'D5:1 E5:1 F5:1 A5:1.5 G5:2 E5:1.5 D5:1 E5:1 F5:1 Bb5:1.5 A5:2', .95, .55, 0, .5); M.canta('voz', 137, 'A4:3 Bb4:2 A4:2 C#5:2.5', .5, .85, .1, 0, .6); colcha(M, cordas, 140, ['Bbmaj7', 'A'], 3.4, 50, 69, 4, .26, .6); M.n(sino, 142, 5, 'A2', .6, .8, .8); M.b('sobe', 142.4, 1)
    # ---- o nome: Ré maior, tudo
    M.b('baque', 147, 1); M.b('gongo', 147, 1); M.b('prato', 147, 1); M.b('taikao', 147, 1); M.ritmo(147, 159, .5, {'taiko': 'X..x..x.', 'taikao': 'X...X...'}, .9, .5); N0 = [('D', 4), ('G', 4), ('D/F#', 2), ('A', 2), ('D', 7.5)]; fim = 'D4:1! E4:1 F#4:1 A4:1! B4:2 A4:1 F#4:1 D4:1! E4:1 F#4:1 A4:1! D5:6.5'; M.canta('trompa', 147, fim, 1.0, .6, -.2); M.dedilha(metais, 147, fim, .7, .55, 0, .9, corpo='trompete'); M.canta('violino', 147, fim, .8, .5, .25, 1)
    seq(lambda M, i, b, p, c, **k: colcha(M, i, b, p, c, 54, 81, 5, **k), M, coro, 147, N0, v=.95, vol=1, vog='a'); seq(lambda M, i, b, p, c, **k: colcha(M, i, b, p, c, 50, 81, 5, **k), M, cordas, 147, N0, v=.6, vol=.75); seq(lambda M, i, b, p, c, **k: colcha(M, i, b, p, c, 38, 62, 3, **k), M, metais, 147, N0, v=.7, vol=.6, corpo='trombone'); M.b('prato', 155, .6); M.b('prato', 159, .9); M.b('timpano', 159, 1); M.b('taikao', 159, 1); M.n(tubular, 159, 6, 'D4', .9, 1, .8); M.dedilha(piano, 164, 'A5:1 D6:4', .7, .7, 0, .5); M.n(sino, 166, 7, 'D3', .5, .8, .8)
    return M, 85.4, [(11.0, 't_juizo', .8, .75), (18.5, 'k_rugido', .85, .9), (20.5, 's_espelho', .6, 1), (22.5, 'm_lamina', .7, 1), (24.5, 'k_fim', .6, .8), (28.5, 't_escudo', .7, 1), (30.5, 'l_cristal', .6, 1), (32.5, 'e_porta', .6, 1), (34.5, 't_sol', .6, 1), (50.6, 'k_espinhos', .7, .9), (50.9, 'k_baque', .7, .9), (52.1, 'l_fim', .5, 1), (53.7, 't_crava', .7, .8), (55.2, 'm_fim', .55, 1), (56.85, 'k_furia', .7, .9), (57.25, 'k_rugido', .8, .85), (59.1, 't_juizo', .6, 1), (60.6, 'e_fim', .5, 1), (62.2, 's_fim', .6, 1), (63.5, 'k_rugido', 1.0, .7)]


def abertura():
    """46 s. Tempos: a Essência 0, os irmãos 11, Thornox 23, Kravenox 29, o céu 35, depois 42, o cristal 50, Escuridão 63, Luz 71, o nome 79"""
    M = Mesa(120, 102, 'catedral', 96); A0 = [('Dm', 4), ('C/E', 4), ('Bbmaj7', 4), ('F/A', 4), ('Gm', 3.5), ('A7', 3)]; bordao(M, 0, ['Dm'] * 6, 3.8, 'D1', .32, .8, .3, 420); M.n(sino, 0, 6, 'D3', .5, .8, .8); M.dedilha(piano, .5, 'D5:1 E5:1 F5:1 A5:1 G5:2 F5:1 E5:1 D5:1 E5:1 F5:1 Bb5:1 A5:3 r:1 Bb5:1.5 A5:.5 G5:1 E5:1 F5:2.5', 1.0, .52, 0, .6)
    seq(lambda M, i, b, p, c, **k: arp(M, i, b, p, c, [0, 2, 4, 3, 5, 4, 3, 2], 43, 74, **k), M, harpa, .5, A0, v=.40, vol=.8, eco=.5); seq(lambda M, i, b, p, c, **k: colcha(M, i, b, p, c, 53, 72, 4, **k), M, cordas, .5, A0, v=.30, vol=.6); M.canta('voz', 11, 'A4:3 Bb4:3 A4:3 F4:2.5', .45, .7, .1, 0, .6)
    # cada irmão com a sua cor: Thornox em maior, Kravenox a mesma frase em menor e mais grave
    M.canta('trompa', 23, 'F3:1! A3:1 C4:1 D4:1! C4:2', .85, .6, -.2); colcha(M, cordas, 23, ['F', 'Bb/F'], 3, 53, 76, 4, .5, .7); M.n(tubular, 23, 4, 'F4', .7, .8, .5); arp(M, harpa, 23, ['F', 'Bb/F'], 3, [0, 2, 4, 5, 4, 2], 53, 84, .5, .9, .4)
    M.canta('cello', 29, 'D2:1! F2:1 Ab2:1 Bb2:1! Ab2:2', .95, .6, .15); M.dedilha(metais, 29, 'D3:1! F3:1 Ab3:1 Bb3:1! Ab3:2', .6, .5, 0, .9, corpo='trombone'); colcha(M, cordas, 29, ['Dm'], 6, 38, 60, 4, .5, .8, trem=11); [M.b('taiko', b, v) for b, v in ((29, .8), (31, .7), (33, .7), (34, .8))]; M.b('sobe', 30.4, 1)
    # o céu se abre
    M.b('baque', 35, 1); M.b('gongo', 35, .9); M.b('prato', 35, .9); M.b('taikao', 35, 1); golpes(M, cordas, 35, [(0, 'Ebmaj7')], 1, 1, .5, 1.4); colcha(M, cordas, 36, ['Ebmaj7'], 6, 46, 72, 4, .45, .8, trem=11); colcha(M, coro, 35, ['Ebmaj7'], 6.8, 46, 70, 4, .8, .95, vog='o'); motor(M, stacc, 35, ['Ebmaj7'], 7, ['X0', 7, 12, 7], .5, 1, .6, 1, .2, corpo='cello'); [M.b('taikao', b, .8) for b in (38, 40)]; [M.b('taiko', b, .8) for b in (41, 41.5)]
    M.b('baque', 42, .7); colcha(M, cordas, 42, ['Bb', 'A7'], 4, 43, 65, 4, .38, .75); M.canta('voz', 42, 'D5:3 C#5:1 A4:4', .55, .8, .1, 0, .6); M.canta('cello', 42, 'Bb2:4 A2:4', .6, .5, -.15)
    # o cristal: um coração que acelera (os mesmos tempos da cena 'cristal' em tomadas.js)
    bordao(M, 50, ['Dm'] * 4, 3.2, 'D1', .6, 1.0, .4, 300); colcha(M, cordas, 50, ['Dm'], 13, 38, 58, 4, .3, .7, trem=9)
    for t, v in ((.5, .55), (.75, .35), (1.75, .6), (2, .38), (3, .65), (3.25, .42), (4.1, .75), (4.32, .48), (5, .85), (5.18, .52), (5.7, .92), (5.86, .6), (6.2, 1)): M.b('baque', 50 + 2 * t, v)
    M.b('sobe', 58.4, 1); [M.b('timpano', 61 + q * .25, .35 + q * .08, .85) for q in range(8)]
    # Escuridão
    M.b('gongo', 63, .9); M.b('prato', 63, .9); M.b('taikao', 63, 1); golpes(M, cordas, 63, [(0, 'Dm'), (4, 'Bb')], 1, .9, .5, .9); colcha(M, coro, 63, ['Dm', 'Gm'], 4, 43, 65, 4, .9, .95, vog='o'); colcha(M, metais, 63, ['Dm', 'Gm'], 3.9, 38, 58, 3, .75, .6, corpo='trombone'); M.canta('trompa', 63, 'D3:1! E3:1 F3:1 A3:2! G3:1 F3:1 E3:1', .9, .6, -.2, -1); motor(M, stacc, 63, ['Dm', 'Bb'], 4, ['X0', 0, 12, 0, 7, 0, 12, 0], .5, 1, .7, 1, .2, corpo='cello'); [M.b('taiko', 63 + q, v) for q, v in ((0, 1), (1.5, .6), (2, .6), (4, .9), (5.5, .6), (6, .6), (7, .7), (7.5, .7))]
    # Luz
    M.b('prato', 71, 1); M.b('baque', 71, .7); colcha(M, coro, 71, ['F', 'C/E'], 4, 55, 79, 4, .9, .95, vog='a'); colcha(M, cordas, 71, ['F', 'C/E'], 4, 53, 80, 4, .6, .7); M.canta('trompa', 71, 'F3:1! G3:1 A3:1 C4:2! Bb3:1 A3:1 G3:1', .95, .6, -.2); M.dedilha(metais, 71, 'F4:1! G4:1 A4:1 C5:2! Bb4:1 A4:1 G4:1', .7, .5, 0, .85, corpo='trompete'); arp(M, harpa, 71, ['F', 'C/E'], 4, [0, 2, 4, 5, 4, 2, 4, 2], 53, 84, .6, .9, .4); M.n(tubular, 71, 4, 'F4', .8, .8, .5); [M.b('taiko', 71 + q, v) for q, v in ((0, .9), (2, .6), (4, .8), (6, .6), (7, .6), (7.5, .7))]; M.b('sobe', 74.4, 1); [M.b('timpano', 77 + q * .25, .4 + q * .07, .9) for q in range(8)]
    # o nome
    M.b('baque', 79, 1); M.b('gongo', 79, 1); M.b('prato', 79, 1); M.b('taikao', 79, 1); fim = 'D4:.75! E4:.75 F#4:.5 A4:1! D5:6.5'; M.canta('trompa', 79, fim, 1.0, .6, -.2); M.dedilha(metais, 79, fim, .7, .55, 0, .9, corpo='trompete'); M.canta('violino', 79, fim, .8, .5, .25, 1); colcha(M, coro, 79, ['D', 'D'], 5, 54, 81, 5, .95, 1, vog='a'); colcha(M, cordas, 79, ['D', 'D'], 5, 50, 81, 5, .6, .75); colcha(M, metais, 79, ['D', 'D'], 5, 38, 62, 3, .7, .6, corpo='trombone'); M.b('prato', 82, .8); M.b('timpano', 82, 1); M.b('taikao', 82, 1); M.dedilha(piano, 86, 'A5:1 D6:4', .7, .7, 0, .5); M.n(sino, 88, 6, 'D3', .5, .8, .8)
    return M, 46.6, [(17.5, 't_juizo', .8, .75), (25.2, 'k_sombra', .5, .8), (31.5, 'k_rugido', .8, .85), (35.5, 't_sol', .6, 1), (39.5, 't_escudo', .5, .8)]


if __name__ == '__main__':
    qual, sai = sys.argv[1], sys.argv[2]; M, dur, fx = globals()[qual](); z = M.pronto(-14.5, ar=3.0, grave_=1.0, tambor=-10.0, melodia=-3.0); SR = O.SR; n = int(dur * SR); z = z[:, :n].copy() if z.shape[1] >= n else np.pad(z, ((0, 0), (0, n - z.shape[1])))
    import banco as K
    for (seg, nome, vol, tom) in fx:
        y = K.faz(nome, 0); y = signal.resample(y, int(len(y) * SR / 48000 / tom)); i = int(seg * SR); y = y[:max(0, n - i)] * vol * .34; z[0, i:i + len(y)] += y; z[1, i:i + len(y)] += y
    f = int(1.6 * SR); z[:, -f:] *= np.linspace(1, 0, f) ** 1.5; z = np.tanh(z * 1.05) / 1.05; z *= .97 / max(.97, np.abs(z).max())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-ar', '48000', sai], input=z.T.astype(np.float32).tobytes(), check=True); q = [20 * np.log10(np.sqrt((p ** 2).mean()) + 1e-6) for p in np.array_split(z, int(dur / 2), axis=1)]; print(sai, 'dur %.1f' % (z.shape[1] / SR), 'a cada 2 s:', ' '.join('%.0f' % a for a in q))
