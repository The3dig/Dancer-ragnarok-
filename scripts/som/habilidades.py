"""Assinaturas das habilidades (24/12, pedido do Rone: "não tô gostando do som das skills").

Antes cada peça de luz da cena tocava o seu som, quase tudo grave: em luta virava um ronco só. Agora cada habilidade tem
UM som inteiro, curto e afinado, com a família do herói:
  Kravenox: garra, espinho, boca e brasa (seco e rasgado)      Thornox: lança, bronze, pedra e sol (metal quente)
  Lyra: vidro, caixinha de música, água e canto                Seraphyne: sucção, portal, espelho e lâmina que canta
  Erya: flauta de espírito, porta, madeira e folha             Mãe: aço antigo, corrente clara e acalanto
Regra: nada abaixo de 90 Hz (no celular só treme), corpo entre 150 e 900 Hz, brilho curto, quase sem eco (o lugar já dá o dele).
Quem escolhe qual toca em cada habilidade: HAB, em 3d/som.js.
"""
import numpy as np
import estudio as E
from estudio import *
from scipy import signal

LISTA = {}


def som(nome, var=1, vol=1.0):
    """25/12: cada assinatura já sai com a sala dela (no celular o eco do jogo é simples); a montaria (mt_) continua seca"""
    c = None if nome.startswith('mt_') else (1.3, .34) if nome.endswith(('_fim', '_juizo', '_canto', '_tempo')) else (.75, .26)
    def d(f): LISTA[nome] = (var, (lambda v: fecha(f(v))) if c is None else (lambda v: fecha(sala(f(v), c[0], 2900, c[1], .014, .6))), vol); return f
    return d


# --------------------------------------------------------------------- peças
def p(x): return x / (np.max(np.abs(x)) + 1e-9)
def fecha(x, hp=92): return filtro(filtro(x, 'hp', hp, 2), 'hp', 60, 2)


def sopro(d, fs, larg=.42, pico=.4, q=1.6, cor=0, dobra=.22):
    """ar que passa: a faixa anda pelos pontos fs [(0..1, Hz)] e o volume faz uma corcova em 'pico'"""
    a, b = [k[0] for k in fs], np.log([k[1] for k in fs])
    def M(T, F): u = np.clip(T / d, 0, 1); c = np.exp(np.interp(u, a, b)); e = np.where(u < pico, (u / max(pico, 1e-3)) ** q, np.clip((1 - u) / (1 - pico), 0, 1) ** q); return (faixa(F, c, larg) + dobra * faixa(F, 2.1 * c, larg * .8)) * e
    return p(pinta(d, M, cor))


def rasgo(d, fs, pico=.35, grao=150, larg=.5):
    """couro rasgando: o mesmo ar, picado em pulsos irregulares"""
    y = sopro(d, fs, larg, pico, 1.3); g = np.clip(.45 + .62 * E._treme(d, SR / grao), 0, 1.5)[:len(y)]; return p(y * g)


def corpo(f0, f1, meia=.045, k=1.5):
    """25/12: era um seno descendo (no alto-falante do celular virava "tuc"). Agora é peso sem nota: ruído grave moldado, com ataque macio"""
    f = (f0 * f1) ** .5; meia *= 1.15; d = max(.14, meia * 6.5); t = tempo(d); lo = p(pinta(d, lambda T, F: faixa(F, f * .82 * (1 + .3 * np.exp(-T * 22)), .42), 1) * np.minimum(1, t / .007) * np.exp(-t * .693 / meia)); me = p(pinta(d, lambda T, F: faixa(F, f * 1.8 + f * 2 * np.exp(-T * 16), .62), .6) * np.minimum(1, t / .005) * np.exp(-t * .693 / (meia * .5)))
    return p(E._fim(satura(.85 * lo + .6 * me, k)))
def seco(f, larg=(500, 3000), meia=.007): d = max(.07, meia * 9); return p(filtro(branco(d), 'bp', (larg[0], min(larg[1], 3400))) * cai(d, .0035, max(.013, meia * 1.5))) * .62   # 25/12: era um estalo de 7 ms
def _macio(x, s): return x * np.minimum(1, np.arange(len(x)) / (SR * s))
def lasca(f, meia=.014, r=MADEIRA): return p(_macio(modos(max(.05, meia * 8), f, r, meia), .0028))
def tine(f, meia=.16, r=(1, 2.0, 3.01, 4.1), b=.8): return p(_macio(modos(meia * 6, f, list(r), meia, brilho=b), .004))
def dedo(f, d=.8, br=.45, am=.995): return p(corda(d, f, br, am))
def acorde(d, notas, boca, sobe=.2, ar=.12, larg=.2): return p(sum(voz(d, f * (1 + ale(-.002, .002)), boca, .04, ar, larg) for f in notas) * pontos(d, (0, 0), (sobe, 1), (min(.95, sobe + .3), .75), (1, 0)))
def rosna(d, tom, boca, rouco=.85, ar=.55, tam=.92, sub=.4, trem=.45): return p(filtro(voz(d, pontos(d, *tom), boca, rouco, ar, .2, tam, sub, trem), 'hp', 150))
def estilha(d, k, f, meia=(.004, .02), dens=((0, 1), (.3, .6), (1, .03)), r=VIDRO[:3]): return p(graos(d, k, f, meia, (.15, .8), dens, r, q=1))
def fila(notas, passo, faz, t0=0., cai_=.93): return [(faz(f), cai_ ** i, t0 + i * passo) for i, f in enumerate(notas)]
def volta(x): return x[::-1]


# ===================================================================== KRAVENOX: garra, espinho, boca, brasa
@som('k_garra', 4, .8)
def _(v): c = (1500, 1750, 1320, 1950)[v]; return soma((rasgo(.26, [(0, c * .5), (.4, c * 1.5), (1, c * .55)], .38, 170), .8), (sopro(.24, [(0, 420), (.45, 900), (1, 300)], .5, .42), .55), (lasca(620 + 60 * v, .01), .28, .095), (corpo(300, 140, .026), .45, .1))


@som('k_garra3', 2, .9)
def _(v):
    um = lambda c, k: soma((rasgo(.22, [(0, c * .5), (.4, c * 1.5), (1, c * .5)], .36, 160), .8 * k), (sopro(.22, [(0, 400), (.45, 950), (1, 300)], .5, .4), .5 * k))
    return soma((um(1450 + 120 * v, .75), 1), (um(1900, .85), 1, .13), (um(1200, 1.1), 1, .29), (corpo(330, 130, .045), .75, .37), (seco(0, (700, 3800), .008), .4, .37), (lasca(540, .016), .35, .372))


@som('k_espinho', 4, .8)
def _(v): b = 520 + 70 * v; return soma((sopro(.2, [(0, 700), (.8, 3400), (1, 4200)], .38, .82, 1.4), .5), *[(lasca(b * (1 + .22 * i) * ale(.96, 1.04), ale(.008, .015)), .4 + .13 * i, .05 + i * .032) for i in range(5)], (corpo(280, 125, .04), .8, .19), (seco(0, (900, 4200), .009), .5, .19), (graos(.2, 9, (900, 3000), (.003, .01), (.15, .5), [(0, 1), (1, .1)], (1, 2.57), q=1), .4, .2))


@som('k_espinhos', 2, .9)
def _(v):
    q = [(lasca(ale(430, 1050), ale(.008, .017)), ale(.35, .8) * (1 - .5 * i / 16), .02 + .60 * (i / 16) ** 1.15 + ale(0, .02)) for i in range(16)]
    return soma((sopro(.62, [(0, 500), (.25, 2300), (1, 1500)], .6, .25), .42), *q, (corpo(270, 118, .055), .85, .03), (corpo(240, 112, .045), .5, .22), (graos(.6, 26, (800, 3300), (.002, .009), (.1, .45), [(0, 1), (.5, .6), (1, .05)], (1, 2.57), q=1), .5, .05))


@som('k_boca', 3, .85)
def _(v): return soma((rosna(.26, [(0, 130 + 10 * v), (.7, 210), (1, 150)], [(0, 'u'), (.7, 'a'), (1, 'o')]) * pontos(.26, (0, 0), (.75, 1), (1, .1)), .6), (lasca(690 + 60 * v, .015), .95, .205), (lasca(1120 + 80 * v, .011), .7, .222), (corpo(310, 135, .04), .8, .205), (seco(0, (500, 2600), .012), .4, .21), (rosna(.2, [(0, 150), (1, 105)], [(0, 'o'), (1, 'u')], 1, .9), .22, .27))


@som('k_furia', 2, .9)
def _(v): d = .95; return soma((sopro(d, [(0, 240), (.32, 1250), (1, 420)], .7, .3, 1.3, 1), .8), (rosna(.72, [(0, 105), (.35, 178 + 10 * v), (1, 120)], [(0, 'o'), (.35, 'a'), (1, 'o')]) * pontos(.72, (0, 0), (.3, 1), (.6, .7), (1, 0)), .62, .1), (estilha(d, 34, (1200, 4200), (.0015, .006), ((0, .2), (.35, 1), (1, .1)), (1, 1.7)), .36), (corpo(260, 120, .06), .55, .26))


@som('k_raio', 3, .85)
def _(v): d = .52; e = pontos(d, (0, 0), (.05, 1), (.35, .7), (1, 0)); f = pontos(d, (0, 1350 + 90 * v), (.25, 620), (1, 290)); g = .55 + .45 * onda(d, 74, 'quad'); return soma((p(fm(d, f, f * .5, 2.6 * pontos(d, (0, 1), (1, .3))) * e), .62), (p(filtro(branco(d), 'bp', (900, 4200)) * g * e), .34), (seco(0, (1500, 6500), .008), .5), (corpo(340, 135, .05), .7, .03), (rosna(d, [(0, 190), (1, 110)], [(0, 'a'), (1, 'o')]) * e, .26))


@som('k_rugido', 2, 1.0)
def _(v): d = 1.0; e = pontos(d, (0, 0), (.14, 1), (.55, .85), (1, 0)); return soma((rosna(d, [(0, 118), (.22, 196 + 12 * v), (.6, 170), (1, 92)], [(0, 'o'), (.2, 'a'), (.6, 'a'), (1, 'u')], .95, .5, .84, .5, .55) * e, 1), (rosna(d, [(0, 176), (.25, 290), (1, 150)], [(0, 'o'), (.25, 'e'), (1, 'o')], .8, .8, .95, .2, .3) * e, .4), (sopro(d, [(0, 600), (.25, 1700), (1, 700)], .7, .25), .28))


@som('k_baque', 3, .95)
def _(v): return soma((corpo(300, 112, .075, 2), 1), (seco(0, (260, 2600), .022), .75), (p(graos(.55, 30, (320, 2300), (.004, .018), (.1, .75), [(0, 1), (.2, .75), (1, .04)], (1, 1.7, 2.8), q=1)), .55, .015), (lasca(410 + 40 * v, .02), .4, .004), (sopro(.5, [(0, 900), (1, 260)], .8, .05, 1.2, 1), .4))


@som('k_chuva', 2, .85)
def _(v):
    q = []
    for i in range(9): t = .02 + i * .083 + ale(0, .02); q += [(sopro(.15, [(0, 2600 * ale(.85, 1.15)), (1, 900)], .24, .6, 1.2), .34, t), (lasca(ale(560, 1000), ale(.009, .016)), ale(.45, .8), t + .125), (corpo(280, 140, .022), .32, t + .125)]
    return soma(*q)


@som('k_sombra', 2, .7)
def _(v): return soma((sopro(.19, [(0, 260), (1, 2300)], .5, .93, 1.8), .8), (sopro(.32, [(0, 1100), (.3, 520), (1, 260)], .7, .08, 1.4, 1), .75, .185), (rosna(.24, [(0, 170), (1, 95)], [(0, 'a'), (1, 'u')], .7, 1.4), .28, .19))


@som('k_eco', 1, .75)
def _(v): b = lambda a: soma((corpo(150, 98, .05, 1.2), a), (seco(0, (150, 600), .012), .25 * a)); return soma((b(1), .7), (b(.75), .7, .19), (acorde(1.1, (146.8, 220, 293.7, 370), [(0, 'u'), (.5, 'o'), (1, 'u')], .35), .5, .1), *fila((587.3, 740, 880, 1174.7), .09, lambda f: tine(f, .14), .3, .9))


@som('k_fim', 1, 1.0)
def _(v):
    d = 1.75; return soma((sopro(.46, [(0, 220), (1, 2600)], .5, .95, 2.2), .6), (rosna(.44, [(0, 100), (1, 240)], [(0, 'u'), (1, 'a')]) * pontos(.44, (0, 0), (1, 1)), .4), (corpo(330, 104, .11, 2.2), 1, .45), (seco(0, (300, 4200), .03), .8, .45), (rosna(1.1, [(0, 215), (.25, 170), (1, 92)], [(0, 'a'), (.5, 'a'), (1, 'u')], .95, .5, .84, .5, .5) * pontos(1.1, (0, 1), (.4, .6), (1, 0)), .62, .46),
        *[(lasca(ale(420, 980), ale(.01, .02)), ale(.25, .6), .5 + i * .045) for i in range(12)], (acorde(1.2, (146.8, 220, 293.7), [(0, 'a'), (1, 'o')], .06, .2), .34, .47), (estilha(1.1, 40, (900, 3800), (.002, .008), ((0, 1), (.4, .5), (1, .02)), (1, 1.7)), .3, .47))


# ===================================================================== THORNOX: lança, bronze, pedra, sol
@som('t_lanca', 4, .75)
def _(v): f = (784, 880, 698.5, 987.8)[v]; return soma((sopro(.13, [(0, 1800), (1, 5200)], .3, .8), .32), (sopro(.34, [(0, 700), (.3, 2100), (1, 600)], .42, .28), .6, .06), (tine(f, .11, (1, 1.5, 2.76, 4.2), .7), .42, .07), (corpo(300, 165, .028), .35, .07))


@som('t_crava', 3, .9)
def _(v): f = (523.3, 587.3, 466.2)[v]; return soma((tine(f, .17, (1, 2.0, 2.76, 4.07, 5.4), .72), .62), (corpo(290, 125, .055, 1.8), .85), (seco(0, (800, 5200), .011), .5), (sopro(.3, [(0, 2200), (1, 700)], .6, .04), .35), (tine(f * 1.5, .12, (1, 2.4), .7), .26, .05))


@som('t_escudo', 2, .8)
def _(v): b = (220, 246.9)[v]; e = pontos(.85, (0, 0), (.05, 1), (.3, .55), (1, 0)); return soma((p(sum(onda(.85, b * r * (1 + ale(-.002, .002))) * a for r, a in ((1, 1), (1.5, .8), (2, .6), (3, .32), (4.02, .18))) * e), .72), (tine(b * 4, .16, (1, 1.51, 2.6), .7), .32), (sopro(.45, [(0, 600), (.4, 2400), (1, 1500)], .5, .3), .34), (corpo(260, 150, .04), .4))


@som('t_luz', 2, .75)
def _(v): e = ((392, 493.9, 587.3, 784, 987.8), (440, 554.4, 659.3, 880, 1108.7))[v]; return soma((acorde(1.0, (e[0] / 2, e[2] / 2, e[0]), [(0, 'u'), (.4, 'a'), (1, 'u')], .25), .42), *fila(e, .062, lambda f: dedo(f, .75, .4, .9945), .02, .95), (sopro(.7, [(0, 1500), (1, 4200)], .4, .5), .12))


@som('t_pedra', 2, .9)
def _(v): return soma((p(graos(.75, 34, (260, 1700), (.006, .024), (.15, .8), [(0, .5), (.35, 1), (1, .05)], (1, 1.7, 2.8), q=1)), .6), *[(corpo(ale(230, 300), ale(118, 140), .04), .8 - .12 * i, .1 + .13 * i) for i in range(4)], *[(seco(0, (420, 2600), .012), .5, .1 + .13 * i) for i in range(4)], (tine(587.3, .12, (1, 1.5, 2.7), .7), .2, .05), (sopro(.6, [(0, 300), (.5, 900), (1, 380)], .8, .4, 1.2, 1), .35))


@som('t_sol', 1, .9)
def _(v):
    d = 1.15; e = pontos(d, (0, 0), (.32, 1), (.5, .8), (1, 0)); c = pontos(d, (0, 500), (.32, 3400), (1, 900)); cor = sum(onda(d, f * (1 + k), 'serra') for f in (196, 293.7, 392) for k in (-.003, .003)); y = E._mascara(cor, lambda T, F: 1 / (1 + (F / np.interp(T, np.linspace(0, d, 40), np.interp(np.linspace(0, d, 40), tempo(d), c))) ** 4))
    return soma((p(y * e), .62), (sopro(d, [(0, 700), (.33, 3000), (1, 1100)], .7, .33), .34), *fila((784, 987.8, 1174.7, 1568), .05, lambda f: tine(f, .18), .33, .9), (corpo(270, 130, .06), .5, .34))


@som('t_onda', 3, .8)
def _(v): f = (587.3, 659.3, 523.3)[v]; return soma((sopro(.6, [(0, 380), (.32, 1900), (1, 520)], .6, .3), .8), (tine(f, .13, (1, 1.5, 2.02, 3), .75), .38, .1), (corpo(280, 140, .05), .5, .1))


@som('t_chuva', 2, .75)
def _(v): e = (1174.7, 987.8, 880, 1318.5, 784, 1174.7, 659.3, 987.8, 587.3, 880, 784, 587.3); return soma(*[(tine(f * (1 if v == 0 else .891), .085, (1, 2, 3.4), .65), ale(.45, .8), i * .068 + ale(0, .014)) for i, f in enumerate(e)], *[(corpo(290, 170, .018), .3, .05 + i * .136) for i in range(6)], (sopro(.85, [(0, 3800), (1, 1500)], .5, .4), .16))


@som('t_bencao', 2, .75)
def _(v): e = ((293.7, 440, 587.3, 740, 880, 1174.7), (261.6, 392, 523.3, 659.3, 784, 1046.5))[v]; return soma((sopro(.42, [(0, 500), (1, 2600)], .4, .85), .28), *fila(e, .055, lambda f: dedo(f, .8, .5, .995), .1, .97), (acorde(.9, (e[0], e[1], e[2]), [(0, 'u'), (.4, 'a'), (1, 'a')], .3), .36, .1), (tine(e[5], .2), .3, .42))


@som('t_juizo', 1, 1.0)
def _(v): return soma((sopro(.34, [(0, 3600), (1, 900)], .4, .9), .4), (p(modos(1.5, 392, SINO, .3, brilho=.86)), .7, .32), (corpo(320, 108, .1, 2), .95, .32), (seco(0, (400, 4600), .02), .6, .32), (acorde(1.2, (196, 293.7, 392, 493.9), [(0, 'a'), (.6, 'a'), (1, 'o')], .08, .15), .42, .34), *fila((1568, 1174.7, 1975.5), .09, lambda f: tine(f, .16), .42, .8), (sopro(.8, [(0, 2600), (1, 700)], .7, .05), .3, .33))


# ===================================================================== LYRA: vidro, caixinha, água, canto
@som('l_lembra', 4, .65)
def _(v): f = (1174.7, 1318.5, 987.8, 1480)[v]; return soma((tine(f, .1, (1, 2.76, 5.4), .6), .6), (tine(f * 1.5, .08, (1, 2.76), .6), .4, .045), (sopro(.3, [(0, 1600), (.3, 4200), (1, 2200)], .35, .25), .26), (dedo(f / 2, .4, .4, .99), .42))


@som('l_cristal', 3, .75)
def _(v): b = (880, 987.8, 784)[v]; return soma(*[(tine(b * r * ale(.995, 1.005), ale(.05, .1), (1, 2.32, 4.25), .6), ale(.35, .7), i * .026) for i, r in enumerate((1, 1.25, 1.5, 2, 2.25, 2.5, 3))], (estilha(.5, 24, (2400, 6200), (.003, .012)), .3, .05), (corpo(330, 190, .03), .4, .03), (seco(0, (2500, 7000), .008), .3))


@som('l_memoria', 2, .75)
def _(v): e = ((587.3, 659.3, 740, 880, 740, 1174.7), (587.3, 784, 740, 659.3, 880, 1174.7))[v]; cx = lambda f: soma((tine(f * 2, .11, (1, 2.9, 5.8), .5), .6), (dedo(f, .5, .35, .992), .35), (seco(0, (3000, 7000), .002), .08)); return soma(*fila(e, .098, cx, .0, .98), (acorde(1.0, (293.7, 440), [(0, 'u'), (1, 'u')], .4, .1), .22))


@som('l_agua', 3, .75)
def _(v):
    q = [(sopro(.85, [(0, 500), (.35, 1700), (1, 600)], .5, .35), .5)]
    for i in range(11): f = (587.3, 659.3, 740, 880, 987.8, 1174.7)[(i * (2 + v)) % 6] * ale(.98, 1.02); L = ale(.04, .08); q.append((p(onda(L, np.linspace(f * .8, f * 1.35, n(L))) * np.hanning(n(L))), ale(.2, .5), .04 + i * .064 + ale(0, .03)))
    return soma(*q, (tine(1174.7, .16, (1, 2), .6), .2, .3))


@som('l_canto', 2, .75)
def _(v): a, b = ((440, 587.3), (493.9, 659.3))[v]; vib = lambda d, f: f * (1 + .008 * np.sin(2 * np.pi * 5.2 * tempo(d)) * np.minimum(1, tempo(d) / .25)); d1, d2 = .42, .75; c = lambda d, f: p(voz(d, vib(d, f), [(0, 'u'), (.4, 'a'), (1, 'u')], .02, .1, .2) * pontos(d, (0, 0), (.2, 1), (.7, .8), (1, 0))); return soma((c(d1, a), .55), (c(d2, b), .6, .32), *fila((a, a * 1.25, a * 1.5, a * 2, a * 2.5), .07, lambda f: dedo(f, .7, .35, .994), .04, .92))


@som('l_fio', 3, .65)
def _(v): f = (440, 493.9, 392)[v]; d = .32; return soma((dedo(f, .4, .8, .988), .6), (p(onda(d, pontos(d, (0, f * 2), (1, f * 5))) * pontos(d, (0, 0), (.1, 1), (1, 0))), .22), (sopro(.28, [(0, 1500), (1, 5200)], .28, .4), .3), (tine(f * 4, .07, (1, 2.4), .6), .3, .16))


@som('l_tempo', 1, .8)
def _(v): tq = lambda f: soma((lasca(f, .008), .8), (tine(f * 2.4, .03, (1, 2.7), .5), .25)); return soma((tq(1250), .8), (tq(930), .8, .16), (tq(1250), .8, .32), (volta(tine(880, .16, (1, 1.5, 2, 3), .8))[-n(.55):], .55, .3), (tine(1174.7, .22, (1, 1.5, 2.01), .7), .55, .84), (corpo(300, 175, .04), .35, .84))


@som('l_fim', 1, .95)
def _(v):
    e = (293.7, 440, 587.3, 740, 880, 1174.7, 1480, 1760); return soma(*fila(e, .052, lambda f: dedo(f, .7, .5, .994), .0, 1.02), (sopro(.46, [(0, 700), (1, 4200)], .4, .92, 1.8), .3), (corpo(330, 150, .07), .7, .45), *[(tine(f * ale(.997, 1.003), .16, (1, 2.32, 4.25), .6), ale(.35, .6), .45 + i * .018) for i, f in enumerate((1174.7, 1480, 1760, 2349, 1318.5, 1975))], (estilha(.9, 46, (2200, 6000), (.004, .018)), .32, .46), (acorde(1.25, (293.7, 440, 587.3, 740), [(0, 'a'), (.6, 'a'), (1, 'u')], .1, .12), .5, .46), (seco(0, (1800, 7000), .014), .4, .45))


# ===================================================================== SERAPHYNE: sucção, portal, espelho, lâmina que canta
@som('s_toque', 4, .75)
def _(v): f = (311.1, 349.2, 277.2, 370)[v]; d = .36; return soma((sopro(.12, [(0, 400), (1, 2400)], .4, .9), .4), (p(fm(d, pontos(d, (0, f * 2.4), (.3, f * 1.2), (1, f)), f * 1.414, 1.8 * np.exp(-tempo(d) * 7)) * cai(d, .004, .07)), .62, .1), (sopro(.3, [(0, 2100), (1, 480)], .4, .08), .42, .11), (corpo(290, 150, .03), .4, .11))


@som('s_suga', 3, .85)
def _(v): k = .5; r = tempo(k) / k; f = (196, 220, 174.6)[v]; return soma((sopro(k, [(0, 3200), (.6, 1100), (1, 300)], .42, .92, 1.9), .8), (p(onda(k, f * (.7 + 1.1 * r ** 2)) * r ** 1.8), .4), (corpo(240, 108, .07, 1.4), .85, k + .05), (tine(f * 4, .16, (1, 1.19, 2.4), .6), .26, k + .05), (sopro(.4, [(0, 700), (1, 260)], .7, .05), .3, k + .05))


@som('s_portal', 2, .8)
def _(v): d = .95; w = 5.5 + 1.2 * v; e = lambda T: np.sin(np.pi * np.clip(T / d, 0, 1)) ** .8; y = pinta(d, lambda T, F: (.18 + .82 * np.cos(np.pi * np.log2(np.maximum(F, 60) / 180) * 2 + w * T * 2.2) ** 8) * faixa(F, 950, 1.1) * e(T)); t = tempo(d); return soma((p(y), .75), (p((onda(d, 185 * (1 + .02 * np.sin(2 * np.pi * 3 * t))) + .7 * onda(d, 277.2 * (1 + .02 * np.sin(2 * np.pi * 2.3 * t))) + .35 * onda(d, 554.4)) * pontos(d, (0, 0), (.3, 1), (1, 0))), .4), (tine(1108.7, .2, (1, 1.19, 2.3), .6), .24, .3))


@som('s_espelho', 3, .8)
def _(v): return soma((seco(0, (1800, 7000), .006), .7), (tine(1244 + 120 * v, .06, VIDRO, .7), .6, .004), (tine(830 + 60 * v, .12, (1, 2.32, 4.25), .6), .42), (estilha(.55, 34, (1700, 6200), (.004, .022), ((0, 1), (.2, .8), (1, .03))), .55, .02), (corpo(320, 180, .025), .45), (sopro(.35, [(0, 5000), (1, 2200)], .5, .05), .18))


@som('s_lamina', 4, .75)
def _(v): f = (932.3, 1108.7, 830.6, 1244.5)[v]; d = .4; return soma((sopro(.3, [(0, 600), (.42, 2600), (1, 800)], .4, .4), .75), (p(onda(d, f * (1 + .05 * np.exp(-((tempo(d) - .12) / .06) ** 2))) * pontos(d, (0, 0), (.3, 1), (1, 0)) + .4 * onda(d, f * 2.76) * pontos(d, (0, 0), (.3, 1), (.7, 0), (1, 0))), .34), (corpo(300, 170, .025), .35, .11))


@som('s_asas', 2, .75)
def _(v): b = lambda k: sopro(.2, [(0, 260), (.4, 780), (1, 320)], .7, .35, 1.3, 1) * k; return soma((b(1), .8), (b(.85), .8, .2), (b(.7), .7, .41), (graos(.6, 18, (1500, 3800), (.002, .006), (.05, .3), q=1), .3), (acorde(.95, (277.2, 415.3, 554.4), [(0, 'u'), (.5, 'a'), (1, 'u')], .35, .25), .34), (tine(1661, .16, (1, 2), .5), .16, .3))


@som('s_corrente', 2, .75)
def _(v):
    q = []; t = 0
    while t < .4: q.append((tine(ale(900, 2000), ale(.014, .04), (1, 1.41, 2.2, 3.1), .7), ale(.35, .9), t)); t += ale(.022, .06)
    return soma(*q, (sopro(.45, [(0, 1800), (1, 500)], .5, .6), .4), (tine(370, .07, METAL[:5], .8), .6, .43), (corpo(260, 130, .045), .6, .43))


@som('s_fim', 1, 1.0)
def _(v):
    k = .62; r = tempo(k) / k; return soma((sopro(k, [(0, 4200), (.6, 1400), (1, 260)], .45, .94, 2.1), .7), (p(onda(k, 130 + 260 * r ** 2) * r ** 2), .35), (corpo(300, 104, .12, 2), .95, k + .11), (tine(554.4, .24, (1, 1.19, 1.5, 2.4, 3.6), .75), .5, k + .11), (estilha(.95, 48, (1500, 5600), (.005, .024)), .42, k + .12), (acorde(1.1, (138.6 * 2, 415.3, 554.4, 659.3), [(0, 'o'), (.5, 'a'), (1, 'u')], .1, .25), .45, k + .12), (sopro(.8, [(0, 2800), (1, 420)], .7, .04), .4, k + .11))


# ===================================================================== ERYA: espírito, porta, madeira, folha
@som('e_espirito', 4, .7)
def _(v):
    q = []
    for i in range(3): f = (659.3, 784, 587.3, 880)[(v + i) % 4]; d = .3 + .05 * i; t = tempo(d); g = f * (1 + .22 * np.exp(-t * 14)) * (1 + .012 * np.sin(2 * np.pi * 6.5 * t)); q += [(p((onda(d, g) + .25 * onda(d, g * 2)) * pontos(d, (0, 0), (.15, 1), (.5, .6), (1, 0))), .42, i * .085), (sopro(d, [(0, f * 2.2), (1, f * 1.6)], .16, .2), .26, i * .085)]
    return soma(*q, (corpo(300, 180, .025), .3, .02))


@som('e_porta', 2, .8)
def _(v):
    d = .3; t = tempo(d); r = p(onda(d, 210 + 90 * t / d + 14 * E._treme(d, 900), 'serra') * (np.sin(2 * np.pi * np.cumsum(30 + 26 * t / d) / SR) > .1)); r = p(filtro(r, 'bp', (380, 2100)) * pontos(d, (0, 0), (.3, 1), (1, .2)))
    return soma((lasca(520, .014), .8), (lasca(780, .01), .5, .05), (r, .22, .07), (acorde(.9, (220, 330, 440, 554.4), [(0, 'u'), (.4, 'a'), (1, 'u')], .35, .15), .5, .2), *fila((659.3, 880, 1108.7), .07, lambda f: tine(f, .16), .3, .9), (sopro(.7, [(0, 700), (.5, 2600), (1, 1500)], .5, .4), .26, .18))


@som('e_marca', 3, .75)
def _(v): e = ((440, 659.3, 880), (493.9, 740, 987.8), (392, 587.3, 784))[v]; ka = lambda f: soma((tine(f, .13, (1, 2.0, 5.4), .5), .7), (lasca(f * 1.5, .008), .18)); return soma(*fila(e, .075, ka, 0, 1.0), (tine(e[2] * 1.5, .16, (1, 2), .5), .3, .24), (sopro(.6, [(0, 900), (.4, 3000), (1, 1800)], .4, .4), .18), (corpo(290, 170, .035), .35))


@som('e_folha', 3, .7)
def _(v): d = .8; f = (587.3, 659.3, 740)[v]; t = tempo(d); g = f * (1 + .01 * np.sin(2 * np.pi * 5.5 * t)); return soma((p(graos(d, 60, (1500, 4600), (.0015, .006), (.1, .6), [(0, .3), (.35, 1), (1, .1)], (1, 1.6), q=1)), .4), (sopro(d, [(0, 500), (.4, 1500), (1, 600)], .5, .4), .5), (p((onda(d, g) + .2 * onda(d, 2 * g)) * pontos(d, (0, 0), (.25, 1), (.6, .7), (1, 0))), .3, .05), (tine(f * 2, .12, (1, 2), .5), .2, .25))


@som('e_escolha', 3, .75)
def _(v): e = ((659.3, 830.6, 987.8), (587.3, 740, 880), (740, 880, 1108.7))[v]; return soma(*[(soma((dedo(f, .45, .7, .99), .7), (tine(f * 2, .06, (1, 2.8), .5), .25)), .95 - .15 * i, i * .105) for i, f in enumerate(e)], *[(sopro(.17, [(0, 900), (.5, 2600), (1, 1200)], .35, .45), .3, i * .105) for i in range(3)], (corpo(300, 160, .035), .45, .21))


@som('e_fim', 1, .95)
def _(v):
    tq = lambda f: soma((lasca(f, .009), .8), (tine(f * 2.4, .03, (1, 2.7), .5), .25)); return soma((tq(1200), .6), (tq(900), .6, .15), (tq(1200), .65, .3), (sopro(.42, [(0, 600), (1, 3000)], .4, .94), .4, .06), (corpo(320, 125, .085, 1.8), .9, .48), (seco(0, (700, 5200), .014), .45, .48), (acorde(1.2, (220, 330, 440, 554.4), [(0, 'a'), (.6, 'a'), (1, 'u')], .1, .15), .55, .49), *fila((1760, 1318.5, 1108.7, 880), .07, lambda f: tine(f, .18), .5, .9), (p(graos(.9, 46, (1500, 4400), (.0015, .006), (.1, .5), [(0, 1), (1, .05)], (1, 1.6), q=1)), .26, .5))


# ===================================================================== MÃE: aço antigo, corrente clara, acalanto
@som('m_lamina', 4, .85)
def _(v): f = (587.3, 659.3, 523.3, 698.5)[v]; return soma((sopro(.36, [(0, 280), (.45, 1300), (1, 380)], .55, .45, 1.5, 1), .85), (sopro(.26, [(0, 1600), (.4, 4400), (1, 2200)], .3, .4), .24, .05), (tine(f, .2, (1, 1.51, 2.76, 4.1, 5.4), .72), .45, .15), (corpo(290, 128, .05), .7, .15), (seco(0, (900, 4600), .008), .35, .15))


@som('m_corrente', 3, .75)
def _(v):
    q = []; t = 0
    while t < .36: q.append((tine(ale(1500, 3000), ale(.012, .034), (1, 1.47, 2.09), .6), ale(.3, .8), t)); t += ale(.018, .05)
    return soma(*q, (sopro(.4, [(0, 900), (1, 2800)], .4, .8), .3), (tine((493.9, 554.4, 440)[v], .13, (1, 1.5, 2.7, 4), .7), .55, .38), (corpo(280, 140, .04), .6, .38))


@som('m_abraco', 2, .75)
def _(v): a = (196, 220)[v]; return soma((acorde(1.2, (a, a * 1.5, a * 2, a * 2.52), [(0, 'u'), (.4, 'o'), (1, 'u')], .3, .1, .16), .7), *fila((a * 2, a * 2.52, a * 3, a * 4), .1, lambda f: dedo(f, .9, .3, .995), .08, .92), (tine(a * 6, .2, (1, 2), .5), .18, .45))


@som('m_passos', 1, .95)
def _(v): return soma(*[(soma((corpo(300 - 20 * i, 112, .05 + .015 * i, 1.8), 1), (seco(0, (300, 2400), .016), .6), (p(graos(.35, 12 + 6 * i, (350, 2000), (.004, .015), (.1, .6), [(0, 1), (1, .05)], (1, 1.7), q=1)), .4)), .6 + .2 * i, i * .17) for i in range(3)], (tine(493.9, .2, (1, 1.5, 2.7), .7), .28, .35))


@som('m_fim', 1, .95)
def _(v): return soma(*[(sopro(.2, [(0, 1500), (.5, 3800), (1, 1800)], .3, .5), .28, i * .07) for i in range(6)], *[(tine(f, .1, (1, 2.76, 4.1), .6), .32, .06 + i * .07) for i, f in enumerate((587.3, 698.5, 880, 784, 987.8, 1174.7))], (corpo(320, 118, .1, 2), .95, .52), (tine(587.3, .28, (1, 1.51, 2.76, 4.1), .75), .5, .52), (seco(0, (500, 4800), .018), .5, .52), (acorde(1.25, (146.8 * 2, 440, 587.3, 740), [(0, 'o'), (.4, 'a'), (1, 'u')], .1, .12), .6, .53), (sopro(.7, [(0, 2200), (1, 500)], .7, .05), .3, .52))


# ===================================================================== MONTARIA (Valtrion, a ave de guerra)
@som('mt_passo', 6, .34)
def _(v): return soma((corpo(205 + 9 * v, 128, .028, 1.1), 1), (seco(0, (240, 1100), .009), .32), (p(graos(.09, 6, (500, 1500), (.002, .006), (.1, .5), [(0, 1), (1, .1)], (1, 1.7), q=1)), .16, .012))


@som('mt_pena', 4, .3)
def _(v): return soma((sopro(.24, [(0, 700), (.4, 1500 + 150 * v), (1, 800)], .5, .35, 1.4, 1), 1), (sopro(.16, [(0, 2200), (1, 1600)], .4, .4), .2, .04))


@som('mt_pia', 3, .5)
def _(v):
    d = (.34, .42, .28)[v]; t = tempo(d); f = (880, 784, 988)[v]; curva = f * (1 + .42 * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5) * (1 + .03 * np.sin(2 * np.pi * 23 * t) * (t > .08)); y = (onda(d, curva) + .35 * onda(d, 2 * curva) + .12 * onda(d, 3 * curva)) * pontos(d, (0, 0), (.12, 1), (.6, .8), (1, 0)); return soma((p(y), .8), (sopro(d, [(0, f * 2), (1, f * 1.6)], .25, .3), .14))


@som('mt_sobe', 1, .6)
def _(v): b = lambda k: sopro(.19, [(0, 300), (.4, 820), (1, 380)], .7, .35, 1.3, 1) * k; return soma((b(1), .7), (b(.8), .7, .17), (LISTA['mt_pia'][1](1), .5, .2), *fila((587.3, 880, 1174.7), .06, lambda f: dedo(f, .6, .4, .993), .3, .9))
