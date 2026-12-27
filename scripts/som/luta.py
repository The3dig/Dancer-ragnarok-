# =====================================================================
#  ⚔️ A luta refeita (25/12, o Rone: "fica tendo uns cliques, não tá um som legal de skill, e podia ter rugido do gigante";
#  "começar a ter som nos bichos também").
#  O que estava errado, medido no vídeo do Ludi: todo golpe tinha um seno descendo de 330 para 110 Hz. O alto-falante do
#  celular não toca o fim dele, então sobrava um "tuc"; e por cima vinha um estalo de 7 ms. Aqui:
#   - o peso é RUÍDO grave moldado (massa), sem nota e com ataque macio: soa "vuump", não "tuc";
#   - pedra, entulho e casca são grãos de ruído (entulho), sem nota;
#   - cada golpe já vem com a sala dele (palco), porque no celular o eco do jogo é simples;
#   - garganta de verdade para os urros (urro): duas vozes, pulso dobrado e rouquidão.
#  Tudo sintetizado aqui, nada baixado.
# =====================================================================
from estudio import *
import estudio as E
import numpy as np
LISTA = {}


def som(nome, var=1, vol=1.0):
    def d(f): LISTA[nome] = (var, f, vol); return f
    return d


def p(x): return x / (np.max(np.abs(x)) + 1e-9)
def env(d, *q): return pontos(d, *q)


def massa(f=140, d=.36, meia=.06, k=1.7, ar=.55):
    """peso sem nota: uma faixa de ruído grave que assenta e, por cima, o ar que ela empurra"""
    t = tempo(d); lo = p(pinta(d, lambda T, F: faixa(F, f * (1 + .3 * np.exp(-T * 22)), .42), 1) * np.minimum(1, t / .007) * np.exp(-t * .693 / meia))
    me = p(pinta(d, lambda T, F: faixa(F, f * 2.1 + f * 2.2 * np.exp(-T * 16), .62), .6) * np.minimum(1, t / .005) * np.exp(-t * .693 / (meia * .5))); return p(E._fim(satura(.85 * lo + ar * me, k)))


def fole(d, fs, pico=.45, larg=.5, q=1.6, cor=.4):
    """ar cortado: faixa de ruído que passeia pelos tons fs = [(t, Hz)], cresce até pico e some"""
    a, b = [x[0] for x in fs], np.log([x[1] for x in fs])
    def M(T, F): u = np.clip(T / d, 0, 1); c = np.exp(np.interp(u, a, b)); e = np.where(u < pico, (u / max(pico, 1e-3)) ** q, np.clip((1 - u) / (1 - pico), 0, 1) ** 1.5); return (faixa(F, c, larg) + .28 * faixa(F, c * 2.1, larg * 1.1)) * e
    return p(pinta(d, M, cor))


def rasga(d, fs, pico=.4, grao=110, larg=.42, fundo=.35):
    """garra na carne ou no pano: o fole com fibras partindo (o volume treme rápido e irregular)"""
    t = tempo(d); y = fole(d, fs, pico, larg, 1.3, 0); f = np.abs(E._treme(d, int(SR / grao))); f = f / (np.percentile(f, 92) + 1e-9); return p(satura(y * (fundo + (1 - fundo) * np.minimum(1.3, f)), 1.6) * np.minimum(1, t / .004))


def entulho(d, k, f=(180, 1700), dens=((0, 1), (.3, .5), (1, .04)), meia=(.008, .028)):
    """pedra, casca e lasca caindo: grãos de ruído, cada um com a sua cor, sem nota e sem estalo"""
    y = np.zeros(n(d)); g = np.linspace(0, 1, 400); c = np.cumsum(np.interp(g, [q[0] for q in dens], [q[1] for q in dens])); u = np.interp(E.R.random(k), c / c[-1], g)
    for x in u:
        m = np.exp(ale(np.log(meia[0]), np.log(meia[1]))); L = m * 8 + .01; fc = np.exp(ale(np.log(f[0]), np.log(f[1]))); q = filtro(branco(L), 'bp', (fc * .72, fc * 1.4)) * cai(L, .0025, m); q = q / (np.std(q) + 1e-9); i = int(x * d * SR); q = q[:len(y) - i]; y[i:i + len(q)] += q * ale(.25, 1)
    return p(y)


def urro(d, f, boca, e, tam=.6, rouco=1.2, sub=.6, trem=.8, ar=.3, dist=2.2, alto=.45):
    """garganta grande: a voz de baixo com pulso dobrado e, uma oitava acima, a que rasga (é ela que o celular mostra)"""
    v = env(d, *e); a = satura(p(voz(d, env(d, *f), boca, rouco, ar, .24, tam, sub, trem)) * v, dist); b = satura(p(voz(d, env(d, *[(t, h * 1.98) for t, h in f]), boca, rouco * 1.25, ar * 2.4, .27, tam * 1.28, 0, trem * .55)) * v, dist * .85); return p(p(a) + alto * p(b))


def palco(x, cauda=.8, brilho=2800, mist=.3, pre=.014, sobra=.62): return sala(x, cauda, brilho, mist, pre, sobra)
def range_(d, f=(18, 46), cor=(260, 900), sobe=1.4):
    """madeira ou pedra rangendo: prende e solta, em pulsos irregulares"""
    t = tempo(d); fr = np.interp(t / d, [0, .5, 1], [f[0], f[1], f[0] * sobe]) * (1 + .25 * E._treme(d, 1500)); ph = np.cumsum(np.maximum(fr, 5)) / SR; s = np.exp(-(ph % 1) * 7) * (.6 + .4 * np.abs(E._treme(d, 1200))); y = filtro(np.diff(s, prepend=0) + branco(d) * .02 * s, 'bp', cor); return p(ressoa(y, cor[0] * 1.4, 6) + .7 * ressoa(y, cor[1] * .75, 7) + .3 * y)


# ===================================================================== golpes comuns, pelo material: macios, porque são os que mais repetem
@som('carne', 5, .62)
def _(v): return soma((massa(150 + 14 * v, .2, .03, 1.5, .8), 1), (rasga(.11, [(0, 1100 + 120 * v), (1, 480)], .25, 150), .42))
@som('planta', 4, .6)
def _(v): return soma((fole(.16, [(0, 700), (.4, 1900 + 150 * v), (1, 800)], .3, .6), .7), (entulho(.24, 9, (420, 2300), meia=(.004, .014)), .6), (massa(180, .16, .024), .5))
@som('pedra', 4, .66)
def _(v): return soma((massa(128 + 12 * v, .24, .036, 1.8, .7), 1), (entulho(.3, 12, (320, 2300), meia=(.005, .018)), .55))
@som('metal', 5, .6)
def _(v): d = .4; m = modos(d, 470 + 62 * v, METAL[:7], .045, brilho=.82) * np.minimum(1, tempo(d) / .004); return soma((filtro(m, 'lp', 3200), .3), (massa(190, .2, .028, 1.6, .7), .85), (fole(.1, [(0, 2600), (1, 1300)], .2, .6), .3))
@som('osso', 4, .55)
def _(v): return soma((entulho(.2, 8, (620, 2300), ((0, 1), (1, .1)), (.004, .012)), .8), (massa(210 + 18 * v, .16, .022, 1.5, .8), .8))
@som('espirito', 4, .6)
def _(v): d = .42; return palco(soma((fole(d, [(0, 420), (.3, 980 + 90 * v), (1, 360)], .22, .42, 1.2), .8), (voz(d, env(d, (0, 250 + 20 * v), (1, 170)), [(0, 'u'), (1, 'o')], .3, 1.4, .2, 1) * env(d, (0, 0), (.18, 1), (1, 0)), .3)), .6, 2600, .3, .01, .5)
@som('critico', 4, .85)
def _(v): return palco(soma((rasga(.2, [(0, 900), (.35, 2700 + 180 * v), (1, 800)], .3, 130, .5), .85), (massa(118 + 9 * v, .42, .07, 2, .8), 1, .03), (entulho(.3, 8, (300, 1500), meia=(.008, .024)), .35, .05)), .7, 2600, .3, .01, .55)
@som('apanha', 4, .75)
def _(v): d = .2; f = 150 + 12 * v; return soma((massa(135 + 10 * v, .26, .045, 1.9, .7), 1), (voz(d, env(d, (0, f * 1.2), (1, f * .75)), [(0, 'o'), (1, 'u')], .7, .5, .2, .95) * env(d, (0, 0), (.15, 1), (1, 0)), .3))
@som('explode_magico', 4, .72)
def _(v): return palco(soma((fole(.16, [(0, 500), (1, 2400)], .85, .5), .5), (massa(150 + 14 * v, .4, .07, 1.9, .9), 1, .12), (fole(.45, [(0, 2600), (.25, 1300), (1, 480)], .06, .7), .6, .12), (entulho(.4, 12, (700, 3200), meia=(.004, .014)), .28, .13)), .8, 3000, .32, .012, .55)
@som('impacto', 4, .95)
def _(v): return palco(soma((massa(92 + 8 * v, .7, .13, 2.2, .75), 1), (massa(190, .3, .04, 1.6, 1), .55), (entulho(.7, 26, (180, 1500)), .55, .02)), 1.2, 2200, .32, .018, .6)
@som('pocao', 3, .3)
def _(v):
    y = np.zeros(n(.5))
    for i in range(3): L = .13; g = pinta(L, lambda T, F: faixa(F, 420 + 90 * i + 40 * v + 1400 * T, .22), .5) * np.hanning(n(L)); k = n(.03 + i * .11); g = p(g)[:len(y) - k]; y[k:k + len(g)] += g * (1 - .2 * i)
    return soma((y, .8), (fole(.3, [(0, 700), (1, 1500)], .4, .5), .16, .1))


# ===================================================================== Kravenox: garra, espinho, boca e garganta
@som('k_garra', 5, .5)
def _(v): c = (1500, 1750, 1320, 1950, 1620)[v]; return soma((rasga(.2, [(0, c * .55), (.4, c * 1.4), (1, c * .5)], .38, 140), .8), (fole(.2, [(0, 380), (.4, 820), (1, 340)], .45, .5), .5))
@som('k_garra3', 3, .92)
def _(v):
    c = 1500 + 120 * v; L = [(rasga(.22 + .03 * i, [(0, c * .5), (.38, c * (1.35 + .22 * i)), (1, c * .42)], .36, 118 - 8 * i, .46), .62 + .16 * i, i * .125) for i in range(3)]
    return palco(soma(*L, (urro(.6, [(0, 74), (.4, 118), (1, 70)], [(0, 'o'), (.4, 'a'), (1, 'r')], [(0, 0), (.3, .8), (.55, 1), (1, 0)], .7, 1.2, .5, .7), .4, .02), (massa(112, .42, .08, 2, .8), .8, .27)), .8, 2600, .3)
@som('k_espinho', 4, .85)
def _(v): return palco(soma((entulho(.2, 14, (220, 1100), ((0, .3), (.7, 1), (1, .5))), .5), (rasga(.26, [(0, 280), (.7, 2100 + 160 * v), (1, 2600)], .72, 95, .4), .72, .05), (massa(130 + 8 * v, .36, .06, 2, .8), 1, .22), (entulho(.45, 16, (260, 1700)), .45, .24)), .8, 2500, .32)
@som('k_espinhos', 2, .95)
def _(v):
    L = []
    for i in range(7): t = .02 + i * .062; L += [(rasga(.2, [(0, 320), (.7, 1700 + 130 * ((i * 3 + v) % 5)), (1, 2300)], .7, 100, .42), .34 + .05 * i, t), (massa(150 - 6 * i, .3, .045, 1.8, .7), .4 + .07 * i, t + .15)]
    return palco(soma(*L, (entulho(.9, 44, (200, 1500), ((0, .4), (.5, 1), (1, .05))), .5, .1), (massa(88, .7, .13, 2.2, .7), .9, .5)), 1.2, 2300, .34, .018)
@som('k_rugido', 3, 1.0)
def _(v): f = 66 + 6 * v; return palco(soma((urro(1.35, [(0, f), (.16, f * 1.75), (.5, f * 1.5), (1, f * .72)], [(0, 'o'), (.18, 'a'), (.62, 'a'), (1, 'u')], [(0, 0), (.1, 1), (.62, .85), (1, 0)], .66, 1.25, .6, .8, .3, 2.3, .6), 1), (fole(1.1, [(0, 500), (.2, 1300), (1, 400)], .15, .7), .22), (massa(96, .5, .1), .35, .06)), 1.5, 2500, .34, .02)
@som('k_furia', 2, .95)
def _(v): f = 58 + 6 * v; return palco(soma((urro(1.0, [(0, f * .8), (.55, f * 1.7), (.75, f * 1.85), (1, f)], [(0, 'u'), (.4, 'o'), (.7, 'a'), (1, 'o')], [(0, 0), (.5, .7), (.72, 1), (1, 0)], .66, 1.2, .6, .75), .95), (fole(1.05, [(0, 200), (.7, 1500), (1, 700)], .7, .7, 2), .55), (massa(90, .6, .12, 2.1, .8), .8, .62)), 1.2, 2600, .32, .018)
@som('k_raio', 3, .85)
def _(v):
    d = .72; t = tempo(d); f = 82 + 6 * v; y = sum(onda(d, f * r * (1 + .012 * np.sin(2 * np.pi * (5 + r) * t)), 'serra') for r in (1, 1.007, 1.5, 2.01)); y = _filtra(y, d, 380, 1700, 520); e = env(d, (0, 0), (.1, 1), (.55, .8), (1, 0)); y = p(y * (.65 + .35 * np.abs(E._treme(d, 260)))) * e
    return palco(soma((fole(.16, [(0, 300), (1, 2300)], .9, .5), .5), (satura(y, 1.8), .75, .08), (rasga(d, [(0, 1300), (.3, 2300), (1, 900)], .2, 190, .5), .42, .08), (massa(120, .36, .06), .6, .1)), .9, 2700, .3)
def _filtra(x, d, a, b, c): return E._mascara(x, lambda T, F: faixa(F, np.interp(T, [0, d * .3, d], [a, b, c]), .75) + .25 * faixa(F, a, .6))
@som('k_boca', 3, .85)
def _(v): return palco(soma((fole(.3, [(0, 1500), (1, 260)], .8, .5, 1.8), .6), (massa(150 + 10 * v, .3, .05, 2.2, 1), 1, .24), (rasga(.24, [(0, 900), (1, 380)], .2, 75, .5), .6, .26), (urro(.5, [(0, 70), (.4, 104), (1, 60)], [(0, 'o'), (.4, 'r'), (1, 'u')], [(0, 0), (.3, 1), (1, 0)], .68, 1.3, .6, .85), .42, .3)), .7, 2200, .3)
@som('k_baque', 3, .98)
def _(v): return palco(soma((fole(.18, [(0, 240), (1, 700)], .92, .5, 2), .4), (massa(80 + 6 * v, .8, .15, 2.4, .7), 1, .14), (massa(185, .34, .05, 1.8, 1), .7, .14), (entulho(1.0, 40, (170, 1500), ((0, 1), (.25, .55), (1, .03))), .7, .16)), 1.4, 2100, .34, .02)
@som('k_sombra', 3, .72)
def _(v): return palco(soma((fole(.3, [(0, 300), (1, 1500 + 120 * v)], .94, .45, 2.4), .7), (voz(.4, env(.4, (0, 150), (1, 95)), [(0, 'a'), (1, 'u')], .5, 2.6, .24, .9) * env(.4, (0, 0), (.2, 1), (1, 0)), .5, .26), (massa(150, .3, .05, 1.6, .7), .6, .28), (fole(.36, [(0, 1400), (1, 320)], .08, .5), .5, .29)), .9, 2300, .34)
@som('k_chuva', 2, .9)
def _(v):
    L = []
    for i in range(9): t = .03 + .075 * i + .02 * ((i * 7 + v) % 3); L += [(fole(.17, [(0, 2600 - 90 * i), (1, 700)], .7, .32, 1.6), .3 + .03 * i, t), (massa(170 - 7 * i, .22, .034, 1.8, .9), .42 + .05 * i, t + .14)]
    return palco(soma(*L, (entulho(1.0, 36, (260, 1700), ((0, .2), (.4, 1), (1, .05))), .42, .15)), 1.1, 2500, .32)
@som('k_fim', 2, 1.0)
def _(v): f = 52 + 5 * v; return palco(soma((fole(.5, [(0, 1700), (.8, 260), (1, 180)], .93, .5, 2.6), .6), (massa(70, 1.2, .22, 2.6, .75), 1, .52), (massa(160, .5, .08, 2, 1), .85, .52), (urro(1.4, [(0, f), (.18, f * 1.7), (.55, f * 1.4), (1, f * .7)], [(0, 'o'), (.2, 'a'), (.6, 'a'), (1, 'u')], [(0, 0), (.1, 1), (.6, .8), (1, 0)], .6, 1.3, .65, .85, .3, 2.4, .6), .62, .5), (entulho(1.6, 60, (150, 1500), ((0, 1), (.2, .6), (1, .03))), .6, .54)), 2.0, 2100, .36, .024)


# ===================================================================== o urro de cada chefe, pela família
FA = lambda f, a=1.7: [(0, f), (.16, f * a), (.5, f * a * .88), (1, f * .66)]
BO = [(0, 'o'), (.18, 'a'), (.62, 'a'), (1, 'u')]
EN = [(0, 0), (.11, 1), (.62, .86), (1, 0)]
@som('r_gigante', 4, 1.0)
def _(v):
    d = 2.5 + .2 * (v % 2); f = (40, 46, 36, 50)[v]; s = (1.75, 1.5, 1.95, 1.35)[v]; g = p(pinta(d, lambda T, F: faixa(F, 230, .7) + .6 * faixa(F, 620, .6), .6) * (.35 + .65 * np.abs(E._treme(d, 3400))) * env(d, (0, 0), (.14, 1), (.7, .7), (1, 0)))
    return palco(soma((fole(.5, [(0, 900), (1, 200)], .95, .55, 2.4), .4), (urro(d, [(0, f), (.15, f * s), (.42, f * s * .94), (.7, f * s * .8), (1, f * .6)], [(0, 'u'), (.14, 'a'), (.4, 'a'), (.7, 'o'), (1, 'u')], [(0, 0), (.1, 1), (.5, .92), (.75, .6), (1, 0)], .50, 1.35, .7, .9, .35, 2.6, .75), 1, .3), (g, .5, .3), (massa(66, 1.0, .2, 2.2, .7), .6, .34)), 2.6, 1900, .4, .045, .55)
@som('r_gigante_morre', 1, 1.0)
def _(v): d = 3.0; return palco(soma((urro(d, [(0, 78), (.1, 92), (.4, 66), (1, 24)], [(0, 'a'), (.35, 'a'), (.65, 'o'), (1, 'u')], [(0, 0), (.05, 1), (.45, .85), (1, 0)], .5, 1.4, .7, .8, .4, 2.5, .7), 1), (entulho(2.4, 90, (130, 1300), ((0, .2), (.5, 1), (1, .2)), (.012, .05)), .65, .7), (massa(58, 1.6, .3, 2.4, .7), 1, 2.35), (massa(130, .6, .1, 2, 1), .7, 2.35)), 2.8, 1800, .38, .04, .5)
@som('r_fera', 3, 1.0)
def _(v): f = 74 + 9 * v; return palco(urro(1.5, FA(f, 1.8), BO, EN, .68, 1.25, .55, .75, .3, 2.2, .65), 1.4, 2600, .32, .02)
@som('r_verme', 2, 1.0)
def _(v): d = 1.9; f = 38 + 6 * v; return palco(soma((urro(d, FA(f, 1.9), [(0, 'u'), (.2, 'o'), (.6, 'r'), (1, 'u')], EN, .5, 1.5, .75, 1, .5, 2.6, .8), 1), (entulho(d, 60, (180, 900), ((0, .3), (.4, 1), (1, .1))), .35)), 1.8, 2000, .36, .03)
@som('r_humano', 3, 1.0)
def _(v): d = 1.25; f = 104 + 9 * v; m = filtro(modos(d, 310, METAL[:6], .22, brilho=.75) * np.minimum(1, tempo(d) / .02), 'lp', 2600); return palco(soma((urro(d, [(0, f), (.15, f * 1.5), (.6, f * 1.38), (1, f * .8)], [(0, 'o'), (.2, 'a'), (.7, 'a'), (1, 'o')], EN, .84, .95, .35, .45, .3, 1.9, .4), 1), (m, .12)), 1.6, 2600, .36, .025)
@som('r_espirito', 3, .95)
def _(v): d = 1.7; f = 300 + 40 * v; t = tempo(d); a = voz(d, env(d, (0, f), (.25, f * 1.9), (.6, f * 1.6), (1, f * .7)) * (1 + .03 * np.sin(2 * np.pi * 6.5 * t)), [(0, 'u'), (.3, 'a'), (.7, 'e'), (1, 'u')], .6, 1.5, .2, 1.02) * env(d, *EN); b = voz(d, env(d, (0, f * .49), (.3, f * .8), (1, f * .4)), [(0, 'o'), (.4, 'a'), (1, 'u')], 1, 1, .24, .8, .4, .5) * env(d, *EN); return palco(soma((satura(p(a), 1.4), .7), (satura(p(b), 1.8), .7), (fole(d, [(0, 500), (.3, 1800), (1, 400)], .25, .5), .35)), 2.2, 3000, .42, .03)
@som('r_osso', 2, .95)
def _(v): d = 1.6; f = 88 + 10 * v; return palco(soma((urro(d, FA(f, 1.6), [(0, 'r'), (.2, 'a'), (.6, 'x'), (1, 'r')], EN, .8, 1.5, .4, .95, 1.4, 2, .6), 1), (entulho(d, 46, (600, 2200), ((0, .3), (.3, 1), (1, .2)), (.004, .012)), .3)), 1.9, 2700, .38, .025)
@som('r_planta', 2, .95)
def _(v): d = 1.9; return palco(soma((range_(d, (16 + 3 * v, 52), (220, 820)), .9), (urro(d, FA(46 + 6 * v, 1.5), [(0, 'u'), (.3, 'o'), (1, 'u')], EN, .56, 1.3, .6, .9, .7, 2.1, .6), .8), (entulho(d, 40, (300, 1700), ((0, .2), (.5, 1), (1, .2))), .35)), 1.6, 2300, .34, .02)
@som('r_inseto', 2, .85)
def _(v): d = 1.3; t = tempo(d); g = pinta(d, lambda T, F: faixa(F, 1500 + 900 * np.sin(np.clip(T / d, 0, 1) * 3.14), .35) + .5 * faixa(F, 3300, .3), .3) * (.3 + .7 * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(np.interp(t / d, [0, .4, 1], [24, 46, 20])) / SR))) * env(d, *EN); return palco(soma((p(g), .8), (urro(d, FA(120 + 14 * v, 1.7), [(0, 'e'), (.4, 'x'), (1, 'r')], EN, 1.05, 1.5, .3, 1, 1.2, 2, .7), .6)), 1.1, 3400, .3, .015)
@som('r_agua', 2, .95)
def _(v): d = 1.7; f = 60 + 8 * v; t = tempo(d); y = urro(d, FA(f, 1.6), [(0, 'u'), (.3, 'o'), (.7, 'o'), (1, 'u')], EN, .62, 1.1, .5, .5, .4, 2, .5); b = .55 + .45 * np.abs(E._treme(d, 1900)); return palco(soma((y * b, 1), (p(pinta(d, lambda T, F: faixa(F, 520 + 240 * np.sin(T * 31) + 120 * np.sin(T * 53), .3), 1) * env(d, *EN) * b), .5)), 1.8, 2000, .4, .025)
@som('r_pedra', 2, .98)
def _(v): d = 1.9; g = p(pinta(d, lambda T, F: faixa(F, 260 + 60 * v, .6) + .7 * faixa(F, 760, .5), .4) * (.2 + .8 * np.abs(E._treme(d, 2300))) * env(d, *EN)); return palco(soma((g, .9), (urro(d, FA(44 + 5 * v, 1.4), BO, EN, .52, 1.3, .7, .9, .4, 2.4, .6), .8), (entulho(d, 50, (200, 1300), ((0, .4), (.3, 1), (1, .1)), (.01, .04)), .5), (massa(74, .9, .18), .5, .1)), 1.9, 2000, .36, .03)
@som('passo_gigante', 3, .85)
def _(v): return palco(soma((massa(62 + 6 * v, .7, .13, 2.2, .6), 1), (massa(140, .3, .045, 1.7, .9), .6), (entulho(.7, 22, (160, 1200)), .45, .03)), 1.4, 1700, .34, .025)


# ===================================================================== o chamado de cada família: o bicho parado perto de você faz a voz dele
@som('b_fera_chama', 4, .72)
def _(v): d = (.75, .95, .5, .85)[v]; f = (72, 62, 96, 80)[v]; return palco(urro(d, [(0, f * .9), (.3, f * 1.25), (1, f * .8)], [(0, 'r'), (.4, 'o'), (1, 'r')], [(0, 0), (.3, .9), (.6, .7), (1, 0)], .74, 1.1, .45, .8, .6, 1.7, .5), .5, 2300, .2)
@som('b_inseto_chama', 4, .5)
def _(v): d = .7; t = tempo(d); r = (17, 23, 29, 20)[v]; g = pinta(d, lambda T, F: faixa(F, 2300 + 260 * v, .28) + .5 * faixa(F, 4100, .25), .2) * np.maximum(0, np.sin(2 * np.pi * r * t)) ** 1.5 * (np.sin(2 * np.pi * 2.6 * t + v) > -.35) * env(d, (0, 0), (.15, 1), (.7, .8), (1, 0)); return p(filtro(g, 'lp', 5200))
@som('b_planta_chama', 3, .62)
def _(v): d = 1.0 + .15 * v; return palco(soma((range_(d, (13 + 3 * v, 34), (240, 780)), .8), (fole(d, [(0, 600), (.5, 1300), (1, 500)], .5, .6), .28)), .6, 2200, .24)
@som('b_pedra_chama', 3, .66)
def _(v): d = .95; return palco(soma((p(pinta(d, lambda T, F: faixa(F, 240 + 40 * v, .5) + .5 * faixa(F, 700, .45), .5) * (.15 + .85 * np.abs(E._treme(d, 2600))) * env(d, (0, 0), (.25, 1), (.7, .7), (1, 0))), .9), (entulho(d, 14, (260, 1300), ((0, .4), (.5, 1), (1, .3))), .35)), .7, 1900, .26)
@som('b_espirito_chama', 4, .6)
def _(v): d = 1.35; f = (262, 311, 233, 349)[v]; t = tempo(d); return palco(soma((voz(d, env(d, (0, f), (.4, f * 1.18), (1, f * .84)) * (1 + .018 * np.sin(2 * np.pi * 5.2 * t)), [(0, 'u'), (.5, 'o'), (1, 'u')], .25, 1.1, .18, 1.02) * env(d, (0, 0), (.35, 1), (1, 0)), .8), (fole(d, [(0, 500), (.5, 900), (1, 420)], .45, .45), .3)), 1.6, 2600, .42, .02)
@som('b_humano_chama', 4, .55)
def _(v): d = (.5, .62, .42, .7)[v]; f = (108, 96, 124, 101)[v]; return palco(voz(d, env(d, (0, f), (.3, f * 1.16), (1, f * .82)), [(0, 'u'), (.4, 'o'), (1, 'u')], .55, .5, .18, .92, .2, .2) * env(d, (0, 0), (.2, 1), (.7, .6), (1, 0)), .5, 2300, .22)
@som('b_osso_chama', 3, .55)
def _(v): d = .8; return palco(soma((entulho(d, 13 + 3 * v, (560, 1900), ((0, .5), (.5, 1), (1, .3)), (.004, .011)), .6), (voz(d, 92 + 7 * v, [(0, 'x'), (.5, 'r'), (1, 'x')], 1, 2.8, .26, 1) * env(d, (0, 0), (.4, 1), (1, 0)), .55)), .8, 2600, .3)
@som('b_agua_chama', 3, .6)
def _(v): d = .8; return palco(p(pinta(d, lambda T, F: faixa(F, 380 + 60 * v + 190 * np.sin(T * (24 + 4 * v)) + 90 * np.sin(T * 47), .22), 1) * (.35 + .65 * np.abs(E._treme(d, 3000))) * env(d, (0, 0), (.2, 1), (.7, .8), (1, 0))), .7, 1900, .3)
@som('b_vazio_chama', 4, .7)
def _(v): d = 1.4; f = (62, 74, 55, 84)[v]; return palco(soma((urro(d, [(0, f * .85), (.45, f * 1.2), (1, f * .75)], [(0, 'u'), (.5, 'o'), (1, 'u')], [(0, 0), (.4, 1), (1, 0)], .6, .9, .5, .4, .8, 1.5, .6), .9), (fole(d, [(0, 700), (.6, 320), (1, 240)], .6, .5), .35)), 1.7, 1800, .42, .025)
@som('b_verme_chama', 3, .8)
def _(v): d = 1.2; f = 44 + 6 * v; return palco(urro(d, [(0, f * .8), (.4, f * 1.3), (1, f * .7)], [(0, 'u'), (.4, 'r'), (1, 'u')], [(0, 0), (.35, 1), (1, 0)], .56, 1.4, .7, 1, .6, 2, .7), 1.0, 1900, .3)
