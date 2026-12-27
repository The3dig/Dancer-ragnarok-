"""Banco de sons do Reino Quebrado Online (24/12): cada efeito esculpido com o estudio.py.

  python3 scripts/som/banco.py              gera 3d/som/banco.bin e 3d/som/banco.js
  python3 scripts/som/banco.py ver nome...  só faz as fotos (espectrogramas) desses sons, para conferir
Formato: 24 kHz, mono, IMA-ADPCM de 4 bits (cada som vira ~12 KB por segundo). O jogo abre só o que usa.
"""
import sys, os, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import estudio as E
from estudio import *
from scipy import signal

SONS = {}      # nome: (quantas variações, função(v), volume de referência)


def som(nome, var=1, vol=1.0):
    def d(f): SONS[nome] = (var, f, vol); return f
    return d


# ===================================================================== botões e avisos (secos e curtos: não cansam)
@som('clique', 3, .5)
def _(v): return soma((modos(.07, 520 + 60 * v, MADEIRA, .011), .8), (filtro(branco(.02), 'bp', (1800, 5200)) * cai(.02, .0005, .003), .35), (modos(.05, 1900 + 90 * v, [1, 2.7], .006), .25))


@som('abre', 2, .5)
def _(v): return soma((pinta(.24, lambda T, F: faixa(F, 700 + 5200 * T / .24, .55) * np.exp(-((T - .1) / .055) ** 2)), .7), (graos(.2, 14, (1800, 5200), (.002, .006), (.1, .4)), .35), (modos(.12, 210, MADEIRA, .03), .5, .02))


@som('fecha', 2, .5)
def _(v): return soma((pinta(.2, lambda T, F: faixa(F, 4200 * np.exp(-T * 9) + 500, .55) * np.exp(-((T - .06) / .045) ** 2)), .7), (modos(.16, 165, MADEIRA, .035), .8, .085))


@som('erro', 1, .55)
def _(v): f = lambda q: modos(.16, q, [1, 1.51, 2.02, 2.9], .035); return soma((filtro(f(196), 'lp', 900), 1), (filtro(f(156), 'lp', 800), 1, .1))


@som('certo', 1, .55)
def _(v): return sala(soma((modos(.6, 784, [1, 2, 3.01, 4.2], .11), .7), (modos(.7, 1175, [1, 2, 3.01, 4.2], .14), .7, .085), (corda(.5, 392, .4, .992), .5)), .7, 5000, .2)


@som('moeda', 4, .6)
def _(v):
    y = np.zeros(n(.42)); t0 = 0
    for i in range(3 + v % 2): g = modos(.3, ale(2300, 3300), [1, 1.34, 2.08, 2.77, 3.6], ale(.035, .075)) * (.95 - .2 * i); k = n(t0); y[k:k + len(g)] += g[:len(y) - k]; t0 += ale(.035, .075)
    return soma((y, 1), (filtro(branco(.42), 'hp', 6000) * cai(.42, .001, .02), .12))


@som('pega', 3, .5)
def _(v): return soma((graos(.16, 18, (900, 3400), (.002, .008), (.2, .7), [(0, 1), (1, .1)]), .7), (modos(.3, 1320 + 130 * v, [1, 2.01, 3.9], .06), .35, .035), (filtro(branco(.1), 'bp', (300, 1200)) * cai(.1, .004, .02), .4))


@som('pocao', 2, .6)
def _(v):
    b = np.zeros(n(.75)); rolha = soma((modos(.09, 430, [1, 1.9], .014), 1), (branco(.02) * cai(.02, .0004, .003), .5)); b[:len(rolha)] += rolha * .8
    for i in range(3): L = .1; f = pontos(L, (0, 260 + 40 * i), (.05, 520 + 60 * i), (L, 330)); g = onda(L, f) * np.hanning(n(L)); k = n(.14 + i * .13); b[k:k + len(g)] += g * .75; h = pinta(L, lambda T, F: faixa(F, 900, .5)) * np.hanning(n(L)) * .16; b[k:k + len(h)] += h
    return soma((b, 1), (sum(modos(.6, f, [1, 2.01], .13) for f in (1046, 1318, 1568)) * pontos(.6, (0, 0), (.1, 1), (1, .6)), .1, .4))


@som('equipa', 3, .55)
def _(v): return soma((modos(.35, 740 + 120 * v, METAL[:8], .035), .5), (graos(.22, 9, (1500, 4200), (.004, .016), (.2, .7), [(0, .3), (.4, 1), (1, .2)], (1, 1.6, 2.7)), .5), (filtro(branco(.12), 'lp', 900) * cai(.12, .003, .025), .7), (modos(.12, 180, MADEIRA, .03), .6, .1))


@som('subiu', 1, .8)
def _(v):
    ac = (261.6, 329.6, 392, 523.3); d = 2.1; cor = sum(voz(d, f, [(0, 'u'), (.35, 'a'), (1, 'o')], .05, .05, .2) * pontos(d, (0, 0), (.12, .8), (.5, 1), (1, 0)) for f in ac)
    arp = soma(*[(corda(1.3, f * 2, .6, .9965), .7, i * .065) for i, f in enumerate((261.6, 329.6, 392, 523.3, 659.3, 784))]); sub = onda(1.2, pontos(1.2, (0, 95), (.25, 65.4), (1.2, 65.4))) * cai(1.2, .01, .28); si = soma(*[(modos(1.5, f, [1, 2, 2.76, 4.1, 5.4], .3), .35, .3 + i * .05) for i, f in enumerate((1046.5, 1318.5, 1568))])
    return sala(soma((cor, .28), (arp, .8), (sub, .8), (si, .55), (pinta(.9, lambda T, F: faixa(F, 1500 + 6000 * T, .8) * (T / .9) ** 2 * (T < .86)), .14)), 1.6, 5200, .3, .02, .7)


@som('missao', 1, .7)
def _(v): return sala(soma(*[(corda(1.2, f, .6, .9965), .8, i * .055) for i, f in enumerate((392, 493.9, 587.3, 784, 987.8, 1174.7))], (modos(1.4, 587.3, SINO, .28), .3, .32), (modos(1.2, 880 * 1.334, [1, 2, 3, 4.2], .22), .25, .38)), 1.3, 5000, .28, .015, .6)


@som('raro', 1, .8)
def _(v):
    d = 1.5; sobe = pinta(.62, lambda T, F: faixa(F, 400 * np.exp(T * 4.6), .35) * (T / .62) ** 1.6); br = soma(*[(modos(1.0, ale(1500, 4800), [1, 2.01, 3.4], ale(.1, .24)), ale(.2, .5), .5 + i * .028) for i in range(16)])
    return sala(soma((sobe, .5), (br, .6), (onda(.9, pontos(.9, (0, 120), (.2, 49), (.9, 41))) * cai(.9, .004, .16), 1, .58), (modos(1.6, 659.3, SINO, .3), .5, .58), (modos(1.6, 987.8, SINO, .26), .35, .6)), 1.5, 5600, .3, .02, .6)


@som('pagina', 2, .45)
def _(v): return soma((pinta(.3, lambda T, F: faixa(F, 2600 + 2600 * np.sin(T * 9), .7) * (np.exp(-((T - .07) / .03) ** 2) + .8 * np.exp(-((T - .19) / .04) ** 2))), .8), (graos(.28, 26, (2200, 6500), (.0015, .005), (.1, .5)), .4))


@som('bigorna', 3, .75)
def _(v): return sala(soma((modos(1.0, 1180 + 70 * v, METAL, .16), .8), (modos(.8, 2960 + 80 * v, [1, 1.51, 2.3], .12), .35), (modos(.14, 240, MADEIRA, .03), .8), (filtro(branco(.04), 'hp', 3000) * cai(.04, .0004, .006), .8)), .7, 5000, .16)


@som('salvo', 1, .4)
def _(v): return soma((corda(.6, 587.3, .4, .993), .6), (corda(.6, 880, .4, .993), .5, .07))


@som('coracao', 1, .8)
def _(v): b = lambda a: soma((onda(.2, 46 + 34 * np.exp(-tempo(.2) * 30)) * cai(.2, .006, .035), a), (filtro(branco(.05), 'lp', 260) * cai(.05, .004, .01), .5 * a)); return soma((b(1), 1), (b(.72), 1, .2))


@som('nota_triste', 1, .7)
def _(v): return sala(soma(*[(corda(1.4, f, .35, .9968), .6, i * .16) for i, f in enumerate((440, 392, 329.6))], (modos(1.6, 220, SINO, .3), .3, .32)), 1.6, 3600, .32, .02, .5)


@som('trombeta', 1, .8)
def _(v):
    y = [];
    for i, (f, d, k) in enumerate(((196, .22, 0), (261.6, .22, .2), (392, .85, .4))): e = pontos(d, (0, 0), (.1, 1), (.75, .8), (1, 0)); a = sum(onda(d, f * q * (1 + .003 * np.sin(2 * np.pi * 5 * tempo(d))), 'serra') for q in (.997, 1.003, .5)); y.append((E._mascara(a, lambda T, F, d=d, f=f: 1 / (1 + (F / (f * (2 + 7 * np.interp(T, [0, d * .15, d], [0, 1, .5])))) ** 4)) * e, .5, k))
    return sala(soma(*y, (pancada(110, 49, .16), .6, .4)), 1.6, 3800, .3, .02, .5)


# ===================================================================== lâmina, flecha e pancada
@som('corte', 5, .7)
def _(v): d = .24 + .03 * (v % 3); c = 1500 + 260 * v; return soma((pinta(d, lambda T, F: (faixa(F, c * np.exp(-((T / d - .5) / .42) ** 2) + 420, .42) + .35 * faixa(F, 2.4 * c * np.exp(-((T / d - .5) / .4) ** 2) + 600, .3)) * np.exp(-((T / d - .46) / .2) ** 2)), 1), (onda(d, pontos(d, (0, 2300 + 90 * v), (.5, 3300 + 90 * v), (1, 2500))) * np.exp(-((tempo(d) / d - .5) / .17) ** 2), .045))


@som('corte_forte', 4, .85)
def _(v): d = .4 + .03 * v; c = 620 + 90 * v; return soma((pinta(d, lambda T, F: (faixa(F, c * np.exp(-((T / d - .55) / .4) ** 2) + 150, .55) + .3 * faixa(F, 3.2 * c * np.exp(-((T / d - .55) / .35) ** 2) + 400, .35)) * np.exp(-((T / d - .52) / .21) ** 2), 1), 1), (onda(d, pontos(d, (0, 60), (.5, 105), (1, 48))) * np.exp(-((tempo(d) / d - .55) / .22) ** 2), .55))


def pancada(f0, f1, meia, k=2.2): d = max(.12, meia * 6); return E._fim(satura(onda(d, f1 + (f0 - f1) * np.exp(-tempo(d) * 26)) * cai(d, .0015, meia), k))


@som('carne', 5, .85)
def _(v): return soma((pancada(185 + 12 * v, 58, .035), 1), (filtro(branco(.09), 'bp', (700 + 90 * v, 2600)) * cai(.09, .0008, .011), .75), (pinta(.16, lambda T, F: faixa(F, 2600 * np.exp(-T * 14) + 350, .6) * np.exp(-T * 20), 1) * (.5 + .5 * lento(.16, 60)), .5, .012), (filtro(branco(.012), 'hp', 4200) * cai(.012, .0003, .002), .5))


@som('metal', 5, .8)
def _(v): return soma((modos(.55, 640 + 95 * v, METAL, .055), .75), (modos(.4, 1900 + 170 * v, [1, 1.42, 2.13, 2.9], .045), .4), (pancada(210, 82, .025), .7), (filtro(branco(.03), 'hp', 2600) * cai(.03, .0003, .004), .9))


@som('pedra', 4, .85)
def _(v): return soma((pancada(150 + 10 * v, 62, .03), .9), (filtro(branco(.07), 'bp', (500, 3400)) * cai(.07, .0005, .009), .9), (graos(.3, 20, (500, 3000), (.003, .014), (.15, .8), [(0, 1), (.3, .5), (1, .05)], (1, 1.8, 2.9)), .7))


@som('osso', 4, .75)
def _(v): return soma((modos(.16, 880 + 110 * v, MADEIRA, .016), .9), (modos(.14, 1330 + 90 * v, MADEIRA, .012), .7, .028), (graos(.22, 11, (900, 2900), (.002, .009), (.2, .8), [(0, 1), (1, .1)], (1, 2.57)), .6), (pancada(150, 80, .018), .5))


@som('planta', 4, .75)
def _(v): return soma((graos(.24, 34, (1400, 5200), (.0015, .007), (.1, .6), [(0, 1), (.4, .5), (1, .05)]), .75), (modos(.14, 190 + 20 * v, [1, 2.4, 4.1], .022), .9), (pinta(.2, lambda T, F: faixa(F, 3000, .8) * np.exp(-T * 22)), .5), (filtro(branco(.02), 'bp', (900, 2400)) * cai(.02, .0004, .003), .7))


@som('espirito', 4, .7)
def _(v): d = .5; return sala(soma((voz(d, pontos(d, (0, 360 + 30 * v), (1, 230)), [(0, 'a'), (1, 'u')], .2, 1.2, .22) * pontos(d, (0, 0), (.12, 1), (1, 0)), .8), (pinta(d, lambda T, F: faixa(F, 2400 * np.exp(-T * 4), .4) * np.exp(-T * 7)), .5), (modos(.45, 990 + 70 * v, [1, 1.52, 2.4], .08), .16)), .8, 3000, .35, .01, .5)


@som('agua', 4, .75)
def _(v):
    y = pinta(.42, lambda T, F: faixa(F, 2300 * np.exp(-T * 5) + 380, .8) * np.exp(-T * 9) * np.minimum(1, T / .006)) * .9
    for i in range(7): L = ale(.02, .05); a = ale(420, 1100); g = onda(L, np.linspace(a, a * ale(1.4, 2.1), n(L))) * np.hanning(n(L)) * ale(.2, .6); k = n(ale(.02, .3)); y[k:k + len(g)] += g[:len(y) - k]
    return soma((y, 1), (pancada(130, 70, .03), .5))


@som('critico', 3, 1.0)
def _(v): return sala(soma((pancada(210, 40, .11, 3), 1.1), (filtro(branco(.14), 'bp', (900, 7000)) * cai(.14, .0004, .018), .95), (modos(.7, 1420 + 180 * v, METAL, .09), .42), (graos(.35, 16, (900, 3800), (.002, .011), (.2, .8), [(0, 1), (1, .05)]), .5), (pinta(.3, lambda T, F: faixa(F, 5200 * np.exp(-T * 10) + 500, .5) * np.exp(-T * 12)), .5)), .7, 4200, .2, .008, .6)


@som('bloqueio', 3, .85)
def _(v): return sala(soma((modos(.7, 330 + 40 * v, METAL, .075), .9), (pancada(170, 74, .04), .9), (filtro(branco(.04), 'bp', (1500, 6000)) * cai(.04, .0004, .006), .7)), .5, 3800, .18)


@som('apanha', 4, .85)
def _(v): return soma((pancada(150 + 12 * v, 46, .05, 2.8), 1.1), (filtro(branco(.1), 'lp', 1500) * cai(.1, .001, .016), .8), (graos(.16, 9, (700, 2400), (.003, .012), (.2, .6), [(0, 1), (1, .1)], (1, 1.6, 2.4)), .4), (voz(.17, pontos(.17, (0, 168 + 9 * v), (1, 104)), [(0, 'a'), (1, 'u')], .5, .2) * cai(.17, .012, .035), .3, .01))


@som('arco', 3, .75)
def _(v): return soma((corda(.35, 118 + 9 * v, .9, .972), .8), (modos(.08, 620, MADEIRA, .01), .6), (pinta(.24, lambda T, F: faixa(F, 3200 * np.exp(-T * 6) + 900, .4) * np.exp(-((T - .05) / .06) ** 2)), .8, .012))


@som('flecha', 3, .8)
def _(v): return soma((pancada(230, 95, .022), .9), (modos(.3, 205 + 20 * v, MADEIRA, .045) * (.6 + .4 * np.sin(2 * np.pi * 52 * tempo(.3))), .7), (filtro(branco(.02), 'bp', (1200, 5000)) * cai(.02, .0003, .003), .8))


@som('tiro_magico', 4, .7)
def _(v): d = .34; return soma((pinta(d, lambda T, F: faixa(F, 700 + 2600 * np.exp(-T * 9), .35) * np.exp(-T * 9) * np.minimum(1, T / .01)), .8), (fm(d, pontos(d, (0, 900 + 80 * v), (1, 330)), 211, 1.6 * np.exp(-tempo(d) * 8)) * cai(d, .004, .05), .5), (modos(.3, 2100 + 160 * v, VIDRO[:3], .04), .2))


@som('explode_magico', 4, .85)
def _(v): return sala(soma((pancada(165, 52, .06), .9), (pinta(.42, lambda T, F: faixa(F, 3600 * np.exp(-T * 8) + 300, .7) * np.exp(-T * 9)), .8), (modos(.5, 1250 + 130 * v, VIDRO, .06), .3)), .6, 4200, .2, .008, .6)


@som('salto', 2, .5)
def _(v): return soma((pinta(.2, lambda T, F: faixa(F, 500 + 1900 * T / .2, .5) * np.exp(-((T - .07) / .05) ** 2)), .8), (graos(.1, 8, (900, 2600), (.002, .006)), .4))


@som('corre', 3, .7)
def _(v): d = .34; return soma((pinta(d, lambda T, F: faixa(F, 380 + 1500 * np.exp(-((T / d - .35) / .25) ** 2), .6) * np.exp(-((T / d - .35) / .24) ** 2), .5), 1), (graos(.2, 12, (800, 2800), (.002, .007), (.1, .5)), .25))


@som('caiu', 1, 1.0)
def _(v): d = 2.2; return sala(soma((pancada(120, 34, .3, 2.6), 1), (voz(d, pontos(d, (0, 130), (.5, 87), (1, 58)), [(0, 'o'), (.5, 'u'), (1, 'u')], .12, .35, .2) * pontos(d, (0, 0), (.1, 1), (1, 0)), .3), (modos(2.2, 98, SINO, .5), .5, .05), (pinta(d, lambda T, F: faixa(F, 900 * np.exp(-T * 1.6) + 90, .7) * np.exp(-T * 2), 1), .5)), 2.0, 2200, .35, .02, .5)


# ===================================================================== magia, por elemento
def chama(d, forte=1.0):
    fl = .45 + .75 * lento(d, 15); return (pinta(d, lambda T, F: faixa(F, 420, 1.1) + .45 * faixa(F, 1500, .7) + .8 * faixa(F, 95, .6), 1) * fl + graos(d, int(26 * d * forte), (1200, 5200), (.0012, .006), (.1, .8)) * .45)


@som('fogo', 3, .85)
def _(v): d = .95; return soma((chama(d) * pontos(d, (0, 0), (.09, 1), (.45, .7), (1, 0)), 1), (pinta(.4, lambda T, F: faixa(F, 260 + 1700 * np.exp(-((T - .1) / .08) ** 2), .6) * np.exp(-((T - .11) / .08) ** 2)), .8))


@som('fogo_explode', 3, 1.0)
def _(v): d = 1.2; return sala(soma((pancada(150, 34, .16, 3), 1.2), (pinta(d, lambda T, F: faixa(F, 5200 * np.exp(-T * 5.5) + 190, 1.0) * np.exp(-T * 4.4) * np.minimum(1, T / .003), .6), 1.1), (chama(d) * pontos(d, (0, 0), (.08, .9), (1, 0)), .7)), .9, 3200, .22, .01, .5)


@som('gelo', 3, .75)
def _(v): d = .9; return sala(soma(*[(modos(ale(.3, .7), ale(2100, 6400), [1, 1.51, 2.32], ale(.05, .14)), ale(.15, .55), i * .021 + ale(0, .02)) for i in range(17)], (pinta(d, lambda T, F: faixa(F, 6400, .6) * np.exp(-((T - .16) / .14) ** 2)), .4), (graos(.5, 30, (3000, 8000), (.001, .004), (.1, .5)), .3)), 1.0, 7000, .28, .01, .5)


@som('gelo_quebra', 3, .85)
def _(v): return sala(soma((filtro(branco(.06), 'hp', 1500) * cai(.06, .0004, .009), 1), (pancada(190, 88, .03), .6), (graos(.6, 46, (1500, 8200), (.006, .055), (.1, .7), [(0, 1), (.25, .6), (1, .04)], (1, 2.32, 4.25)), .85)), .7, 7500, .2, .008, .5)


@som('raio', 4, .95)
def _(v):
    d = .85; y = np.zeros(n(d))
    for i in range(4 + v % 2): k = n(0 if i == 0 else ale(.015, .22)); L = ale(.05, .16); g = filtro(branco(L), 'hp', 700) * cai(L, .0003, ale(.008, .028)) * (1 if i == 0 else ale(.3, .7)); y[k:k + len(g)] += g[:len(y) - k]
    z = onda(d, 104 + 9 * v + 14 * E._treme(d, 500), 'serra') * (R.random(n(d)) * .5 + .5) * np.exp(-tempo(d) * 7) * (.4 + .9 * lento(d, 38)); return soma((satura(y, 2.4), 1), (filtro(z, 'bp', (260, 6200)), .5), (pancada(120, 38, .12), .8), (pinta(d, lambda T, F: faixa(F, 210, .9) * np.exp(-T * 4.5), 2), .55))


@som('feixe', 2, .75)
def _(v): d = .95; e = pontos(d, (0, 0), (.06, 1), (.7, .8), (1, 0)); return soma((fm(d, 196 + 20 * v, 131, 5.5 * pontos(d, (0, 1), (1, .3))) * e, .7), (filtro(branco(d) * (.5 + .5 * onda(d, 88, 'quad')), 'bp', (1300, 7200)) * e, .35), (onda(d, 65) * e, .5), (modos(.5, 1570, VIDRO[:3], .08), .15))


@som('luz', 3, .7)
def _(v): d = 1.0; b = (880, 987.8, 1174.7)[v]; return sala(soma(*[(modos(.9, b * r, [1, 2, 3.01], .16), .32, i * .035) for i, r in enumerate((1, 1.25, 1.5, 2, 2.5))], (sum(voz(d, b / 2 * r, [(0, 'u'), (1, 'a')], .04, .1, .22) for r in (1, 1.5)) * pontos(d, (0, 0), (.3, 1), (1, 0)), .22), (pinta(.5, lambda T, F: faixa(F, 5600, .7) * np.exp(-((T - .1) / .1) ** 2)), .22)), 1.3, 6500, .32, .015, .5)


@som('pilar', 2, .95)
def _(v):
    d = 1.6; ac = (196, 246.9, 293.7, 392) if v == 0 else (220, 277.2, 329.6, 440); cor = sum(voz(d, f, [(0, 'u'), (.3, 'a'), (1, 'a')], .05, .08, .2) for f in ac) * pontos(d, (0, 0), (.16, 1), (.6, .8), (1, 0))
    return sala(soma((cor, .32), (pinta(d, lambda T, F: (faixa(F, 260 + 2400 * np.minimum(1, T / .3), .8)) * pontos(d, (0, 0), (.14, 1), (1, 0))[np.minimum((T * SR).astype(int), n(d) - 1)]), .5), (pancada(110, 44, .2), .9, .1), (modos(1.4, ac[0] * 4, SINO, .26), .4, .12)), 1.7, 5200, .32, .015, .5)


@som('sino_santo', 1, .85)
def _(v): return sala(modos(2.2, 440, SINO, .42), 1.6, 4500, .3, .02, .5)


@som('sombra', 3, .85)
def _(v): d = 1.05; e = pontos(d, (0, 0), (.42, 1), (.5, .7), (1, 0)); return sala(soma((voz(d, pontos(d, (0, 92 + 7 * v), (.45, 58), (1, 41)), [(0, 'u'), (.45, 'o'), (1, 'u')], .7, .5, .2, .62, .5) * e, .75), (pinta(d, lambda T, F: faixa(F, 240 + 1300 * (T / d) ** 2, .55) * (T / d) ** 1.5 * (T < .45) + faixa(F, 700 * np.exp(-(T - .45) * 5) + 90, .8) * np.exp(-np.maximum(0, T - .45) * 7) * (T >= .45)), .7), (pancada(98, 33, .14), .9, .44)), 1.1, 2400, .28, .012, .5)


@som('vazio', 2, .95)
def _(v): d = 1.25; k = .8; return sala(soma((pinta(d, lambda T, F: faixa(F, 3800 * np.exp(-T * 3.6) + 70, .5) * (T / k) ** 2.2 * (T < k)), 1), (onda(k, pontos(k, (0, 44), (1, 118 + 14 * v))) * (tempo(k) / k) ** 2, .7), (pancada(150, 27, .16, 3.2), 1.3, k), (filtro(branco(.3), 'lp', 900) * cai(.3, .001, .05), .9, k)), 1.2, 2200, .25, .01, .5)


@som('vento', 3, .75)
def _(v): d = .9; a = 6 + v; return pinta(d, lambda T, F: (faixa(F, 760 + 520 * np.sin(T * a + v), .32) + .7 * faixa(F, 1700 + 900 * np.sin(T * a * 1.3 + 1), .26) + .35 * faixa(F, 240, .7)) * np.sin(np.pi * np.clip(T / d, 0, 1)) ** 1.3)


@som('onda_agua', 3, .85)
def _(v):
    d = 1.15; y = pinta(d, lambda T, F: (faixa(F, 340 + 2300 * np.exp(-((T - .4) / .22) ** 2), .85)) * np.exp(-((T - .42) / .25) ** 2), .5) * 1.2
    for i in range(20): L = ale(.02, .07); a = ale(260, 950); g = onda(L, np.linspace(a, a * ale(1.3, 2), n(L))) * np.hanning(n(L)) * ale(.05, .28); k = n(ale(.1, 1.0)); y[k:k + len(g)] += g[:len(y) - k]
    return soma((y, 1), (pancada(90, 42, .12), .5, .32))


@som('terra', 3, 1.0)
def _(v): d = 1.15; return soma((pancada(105, 31, .2, 3), 1.2), (pinta(d, lambda T, F: faixa(F, 130, .9) * np.exp(-T * 3.6), 2) * (.5 + .7 * lento(d, 22)), 1), (graos(d, 60, (260, 2400), (.004, .02), (.1, .8), [(0, 1), (.2, .8), (1, .05)], (1, 1.7, 2.8)), .75), (filtro(branco(.09), 'bp', (400, 3500)) * cai(.09, .0006, .013), .8))


@som('corrente', 3, .75)
def _(v):
    y = np.zeros(n(.75)); t0 = .0
    while t0 < .56: g = modos(.16, ale(1500, 3700), [1, 1.41, 2.2, 3.1], ale(.012, .036)) * ale(.35, 1); k = n(t0); y[k:k + len(g)] += g[:len(y) - k]; t0 += ale(.016, .062)
    return soma((y, 1), (pinta(.7, lambda T, F: faixa(F, 2600, .6) * np.exp(-((T - .25) / .2) ** 2)), .18), (modos(.3, 520, METAL[:6], .05), .5, .53))


@som('escudo', 2, .8)
def _(v): d = 1.1; e = pontos(d, (0, 0), (.1, 1), (.35, .6), (1, 0)); return sala(soma((sum(onda(d, f * (1 + .003 * i)) for i, f in enumerate((220, 330, 440, 660))) * e * (.75 + .25 * np.sin(2 * np.pi * 7 * tempo(d))), .22), (pinta(.6, lambda T, F: faixa(F, 700 + 3600 * T, .3) * np.exp(-((T - .16) / .13) ** 2)), .6), (modos(1.0, 1320 + 90 * v, VIDRO, .15), .4, .1), (pancada(140, 66, .06), .6, .09)), 1.0, 5000, .25, .012, .5)


@som('portal', 2, .85)
def _(v): d = 1.4; w = 2 * np.pi * (1.6 + .5 * v); return sala(soma((pinta(d, lambda T, F: (.3 + .7 * np.cos(np.pi * np.log2(F / 100) * 2.2 + w * T * 2.4) ** 6) * faixa(F, 900, 1.3) * np.sin(np.pi * np.clip(T / d, 0, 1)) ** .9), .9), (fm(d, pontos(d, (0, 70), (.5, 118), (1, 62)), 47, 2.6) * np.sin(np.pi * tempo(d) / d), .5), (modos(1.0, 1480, VIDRO, .14), .15, .25)), 1.2, 4600, .28, .015, .5)


@som('runa', 3, .7)
def _(v): d = .95; f = (110, 130.8, 146.8)[v]; return sala(soma((sum(voz(d, f * r, [(0, 'u'), (1, 'o')], .1, .1, .2, .8) for r in (1, 1.5)) * pontos(d, (0, 0), (.25, 1), (1, 0)), .5), (modos(.9, f * 8, SINO, .17), .5, .03), (pinta(.5, lambda T, F: faixa(F, 3400, .5) * np.exp(-((T - .12) / .1) ** 2)), .2)), 1.1, 4200, .3, .012, .5)


@som('cura', 2, .75)
def _(v): e = ((523.3, 659.3, 784, 1046.5, 1318.5), (587.3, 740, 880, 1174.7, 1480))[v]; d = 1.5; return sala(soma(*[(corda(1.1, f, .45, .9962), .55, i * .075) for i, f in enumerate(e)], (sum(voz(d, f / 2, [(0, 'u'), (.5, 'a'), (1, 'u')], .03, .12, .22) for f in e[:3]) * np.sin(np.pi * tempo(d) / d) ** 1.4, .22), (pinta(1.1, lambda T, F: faixa(F, 5200, .6) * np.exp(-((T - .5) / .3) ** 2)), .09)), 1.4, 5600, .3, .015, .5)


@som('bencao', 2, .8)
def _(v): e = ((392, 493.9, 587.3, 784), (440, 554.4, 659.3, 880))[v]; d = 1.4; return sala(soma((pinta(.55, lambda T, F: faixa(F, 700 * np.exp(T * 3.6), .4) * (T / .55) ** 1.5), .35), *[(corda(1.0, f * 2, .5, .996), .5, .2 + i * .045) for i, f in enumerate(e)], (sum(voz(d, f, [(0, 'o'), (.4, 'a'), (1, 'a')], .04, .06, .2) for f in e) * pontos(d, (0, 0), (.35, 1), (1, 0)), .22), (modos(1.4, e[0] * 2, SINO, .24), .4, .36), (pancada(120, 58, .1), .5, .35)), 1.4, 5400, .28, .015, .5)


@som('asas', 3, .7)
def _(v): d = .5; b = lambda T, c: np.exp(-((T - c) / .045) ** 2); return soma((pinta(d, lambda T, F: (faixa(F, 420, .7) + .4 * faixa(F, 1700, .7)) * (b(T, .08) + .85 * b(T, .29)), .6), 1), (graos(d, 22, (1500, 4600), (.0015, .005), (.05, .4), [(0, 0), (.16, 1), (.35, .1), (.58, .8), (1, 0)]), .4))


@som('mordida', 3, .85)
def _(v): return soma((voz(.24, pontos(.24, (0, 120), (1, 74)), [(0, 'r'), (1, 'o')], 1, .3, .2, .75, .5) * pontos(.24, (0, 0), (.6, 1), (1, .2)), .55), (modos(.12, 760 + 80 * v, MADEIRA, .013), 1, .17), (modos(.1, 1240, MADEIRA, .009), .7, .188), (graos(.2, 13, (500, 2600), (.003, .012), (.2, .7), [(0, 1), (1, .1)]), .6, .18), (pancada(170, 72, .03), .8, .17))


@som('espinho', 4, .8)
def _(v): return soma((pinta(.16, lambda T, F: faixa(F, 900 + 4200 * T / .16, .4) * (T / .16) ** 1.2), .6), (modos(.12, 430 + 50 * v, MADEIRA, .016), .9, .13), (graos(.22, 16, (700, 3600), (.002, .009), (.2, .8), [(0, 1), (1, .06)]), .7, .13), (pancada(190, 78, .028), .7, .13))


@som('impacto', 4, 1.0)
def _(v): d = 1.5; return sala(soma((pancada(125, 27, .24, 3.4), 1.35), (filtro(branco(.3), 'bp', (180, 3200)) * cai(.3, .0008, .035), .9), (graos(d, 44, (220, 2600), (.005, .03), (.1, .7), [(0, 1), (.15, .7), (1, .03)], (1, 1.7, 2.8)), .6), (modos(1.2, 92 + 8 * v, METAL[:7], .16), .35), (pinta(d, lambda T, F: faixa(F, 110, .8) * np.exp(-T * 3), 2), .6)), 1.3, 2600, .25, .012, .5)


@som('carga', 2, .7)
def _(v): d = 1.0; r = tempo(d) / d; return soma((pinta(d, lambda T, F: faixa(F, 220 * np.exp(T / d * 2.7), .32) * (T / d) ** 1.8), .8), (fm(d, 90 * np.exp(r * 1.6), 45 * np.exp(r * 1.6), 3) * r ** 2 * (.6 + .4 * np.sin(2 * np.pi * np.cumsum(6 + 26 * r) / SR)), .5), (graos(d, 30, (1800, 5600), (.001, .004), (.1, .6), [(0, 0), (1, 1)]), .3))


# ===================================================================== bichos: [ataca, sofre, morre] por família
@som('b_inseto_ataca', 3, .75)
def _(v): d = .42; f = 34 + 5 * v; return soma((graos(d, 30, (1900, 4300), (.002, .006), (.3, .9), [(0, .4), (.4, 1), (1, .1)], (1, 1.7, 2.9)), .9), (filtro(onda(d, pontos(d, (0, f), (.5, f * 2.2), (1, f))), 'lp', 200) * 0 + voz(d, pontos(d, (0, 210), (.45, 330), (1, 180)), [(0, 'x'), (1, 'i')], 1, 1.4, .2, 1.3, 0, 1) * pontos(d, (0, 0), (.3, 1), (1, 0)), .5))
@som('b_inseto_sofre', 3, .7)
def _(v): d = .26; return soma((voz(d, pontos(d, (0, 620 + 60 * v), (.3, 980), (1, 430)), [(0, 'i'), (1, 'x')], .8, .8, .18, 1.35) * cai(d, .012, .06), .9), (graos(.2, 12, (2200, 4800), (.002, .005), (.2, .8)), .5))
@som('b_inseto_morre', 2, .8)
def _(v): d = .8; return soma((voz(d, pontos(d, (0, 760), (.25, 900), (1, 190)), [(0, 'i'), (.5, 'x'), (1, 'r')], 1.1, 1.0, .2, 1.25, 0, .7) * pontos(d, (0, 0), (.06, 1), (1, 0)), .8), (graos(d, 38, (1500, 4400), (.002, .007), (.2, .8), [(0, 1), (1, .1)]), .5), (soma((pancada(150, 60, .05), .8), (pinta(.25, lambda T, F: faixa(F, 1300 * np.exp(-T * 8) + 260, .7) * np.exp(-T * 9), 1), .9)), .8, .42))


def range_madeira(d, hz0, hz1, f=310):
    """madeira que range: solavancos cada vez mais rápidos numa caixa oca"""
    r = np.cumsum(np.linspace(hz0, hz1, n(d)) * (1 + .3 * E._treme(d, 900))) / SR; p = np.diff(np.floor(r), prepend=0) > 0; x = p * (.6 + .4 * R.random(n(d))); y = sum(ressoa(x, f * k * (1 + .02 * i), 18) * g for i, (k, g) in enumerate(((1, 1), (2.2, .8), (4.1, .55), (7.3, .3)))); return forca(y, 1)


@som('b_planta_ataca', 3, .8)
def _(v): d = .45; return soma((range_madeira(d, 34, 150, 290 + 30 * v) * pontos(d, (0, .1), (.6, 1), (1, 0)), .8), (pinta(d, lambda T, F: faixa(F, 700 + 1500 * np.exp(-((T - .28) / .08) ** 2), .5) * np.exp(-((T - .28) / .08) ** 2)), .8), (graos(d, 18, (1500, 4500), (.002, .006), (.1, .5)), .3))
@som('b_planta_sofre', 3, .75)
def _(v): return soma((range_madeira(.24, 120, 46, 420 + 40 * v) * cai(.24, .004, .07), .8), (modos(.12, 260, MADEIRA, .02), .8), (graos(.2, 14, (900, 3600), (.002, .008), (.2, .7)), .5))
@som('b_planta_morre', 2, .85)
def _(v): d = 1.0; return soma((range_madeira(d, 90, 16, 240) * pontos(d, (0, 1), (.7, .6), (1, 0)), .8), (graos(d, 40, (400, 3400), (.003, .016), (.2, .9), [(0, .6), (.55, 1), (1, .05)], (1, 2.57)), .8), (pancada(110, 48, .08), .9, .55))


@som('b_pedra_ataca', 3, .85)
def _(v): d = .5; return soma((pinta(d, lambda T, F: faixa(F, 330, .9) * np.exp(-((T - .22) / .14) ** 2), 1.4) * (.35 + .9 * lento(d, 46)), 1), (graos(d, 24, (420, 2400), (.004, .015), (.2, .8), [(0, .3), (.5, 1), (1, .1)], (1, 1.8, 2.9)), .7), (pancada(100, 50, .06), .6, .2))
@som('b_pedra_sofre', 3, .8)
def _(v): return soma((modos(.3, 1500 + 200 * v, VIDRO[:4], .04), .5), (graos(.28, 18, (700, 3600), (.003, .014), (.2, .8), [(0, 1), (1, .1)]), .8), (pancada(170, 84, .03), .8))
@som('b_pedra_morre', 2, .95)
def _(v): d = 1.2; return soma((graos(d, 74, (240, 3000), (.004, .028), (.1, .9), [(0, 1), (.4, .8), (1, .04)], (1, 1.7, 2.9)), .9), (pinta(d, lambda T, F: faixa(F, 150, .9) * np.exp(-T * 3), 2) * (.4 + .8 * lento(d, 18)), .9), (pancada(110, 36, .14), 1, .05), (modos(.8, 1320, VIDRO, .1), .25, .02))


@som('b_espirito_ataca', 3, .75)
def _(v): d = .75; return sala(soma((voz(d, pontos(d, (0, 190 + 20 * v), (.4, 330 + 20 * v), (1, 170)), [(0, 'u'), (.4, 'a'), (1, 'o')], .3, 1.5, .2, 1.05) * pontos(d, (0, 0), (.4, 1), (1, 0)), .9), (pinta(d, lambda T, F: faixa(F, 900 + 1800 * np.exp(-((T - .3) / .12) ** 2), .4) * np.exp(-((T - .3) / .14) ** 2)), .5)), 1.0, 2800, .35, .015, .5)
@som('b_espirito_sofre', 3, .7)
def _(v): d = .42; return sala(voz(d, pontos(d, (0, 520 + 50 * v), (.2, 640), (1, 280)), [(0, 'a'), (1, 'u')], .3, 1.6, .2) * pontos(d, (0, 0), (.1, 1), (1, 0)), .9, 3000, .35, .01, .5)
@som('b_espirito_morre', 2, .85)
def _(v): d = 1.5; return sala(soma((voz(d, pontos(d, (0, 420), (.2, 560), (1, 120)) * (1 + .03 * np.sin(2 * np.pi * 6 * tempo(d))), [(0, 'a'), (.4, 'o'), (1, 'u')], .25, 1.3, .2) * pontos(d, (0, 0), (.12, 1), (1, 0)), .9), (pinta(d, lambda T, F: faixa(F, 2600 * np.exp(-T * 1.8) + 200, .45) * np.exp(-T * 2.4)), .4)), 1.5, 2600, .4, .02, .45)


@som('b_humano_ataca', 4, .7)
def _(v): d = .24 + .03 * (v % 2); f = 122 + 11 * v; return soma((voz(d, pontos(d, (0, f), (.3, f * 1.35), (1, f * .8)), [(0, 'a' if v % 2 else 'e'), (1, 'a')], .6, .2, .15, .97) * pontos(d, (0, 0), (.16, 1), (.6, .6), (1, 0)), .9), (graos(d, 6, (1700, 3600), (.004, .012), (.1, .4), None, (1, 1.4, 2.2)), .3))
@som('b_humano_sofre', 4, .7)
def _(v): d = .22; f = 150 + 13 * v; return soma((voz(d, pontos(d, (0, f * 1.2), (1, f * .72)), [(0, 'a'), (1, 'u' if v % 2 else 'o')], .6, .24, .15, .97) * cai(d, .01, .05), .9), (modos(.2, 1500, METAL[:5], .02), .18))
@som('b_humano_morre', 3, .8)
def _(v): d = .8; f = 165 - 12 * v; return soma((voz(d, pontos(d, (0, f), (.2, f * 1.1), (1, f * .42)), [(0, 'a'), (.5, 'o'), (1, 'u')], .6, .24, .15, .95) * pontos(d, (0, 0), (.08, 1), (1, 0)), .8), (soma((pancada(120, 52, .05), 1), (graos(.35, 12, (900, 3600), (.006, .03), (.2, .8), [(0, 1), (1, .1)], (1, 1.47, 2.6)), .6)), .8, .52))


@som('b_fera_ataca', 3, .9)
def _(v): d = .62; f = 78 + 8 * v; return soma((satura(voz(d, pontos(d, (0, f), (.35, f * 1.5), (1, f * .7)), [(0, 'o'), (.35, 'a'), (1, 'r')], 1.2, .26, .22, .72, .6, .75) * pontos(d, (0, 0), (.22, 1), (.6, .7), (1, 0)), 1.8), 1), (pancada(90, 46, .1), .4, .1))
@som('b_fera_sofre', 3, .8)
def _(v): d = .32; f = 170 + 20 * v; return satura(voz(d, pontos(d, (0, f), (.2, f * 1.7), (1, f * .7)), [(0, 'e'), (.3, 'a'), (1, 'o')], .9, .28, .2, .85, .4) * pontos(d, (0, 0), (.08, 1), (1, 0)), 1.6)
@som('b_fera_morre', 2, .95)
def _(v): d = 1.25; f = 110 - 12 * v; return soma((satura(voz(d, pontos(d, (0, f * 1.3), (.15, f * 1.6), (1, f * .36)), [(0, 'a'), (.4, 'o'), (1, 'u')], 1.2, .26, .22, .72, .6, .65) * pontos(d, (0, 0), (.06, 1), (1, 0)), 1.7), 1), (pancada(100, 40, .11), 1, .85))


@som('b_osso_ataca', 3, .75)
def _(v): d = .42; return soma((graos(d, 20, (800, 2700), (.003, .012), (.3, .9), [(0, .5), (.4, 1), (1, .1)], (1, 2.57, 4.95)), .9), (voz(d, 96, [(0, 'x'), (1, 'r')], .8, 2.2, .24, 1.05) * pontos(d, (0, 0), (.4, 1), (1, 0)), .35))
@som('b_osso_sofre', 3, .75)
def _(v): return graos(.26, 13, (900, 3000), (.003, .012), (.3, 1), [(0, 1), (1, .1)], (1, 2.57, 4.95))
@som('b_osso_morre', 2, .85)
def _(v): d = .95; return soma((graos(d, 48, (600, 2900), (.003, .016), (.2, 1), [(0, 1), (.35, .9), (1, .04)], (1, 2.57, 4.95)), 1), (voz(d, pontos(d, (0, 120), (1, 62)), [(0, 'a'), (1, 'x')], .7, 2, .24) * pontos(d, (0, 0), (.1, 1), (1, 0)), .3))


@som('b_agua_ataca', 3, .75)
def _(v):
    d = .5; y = pinta(d, lambda T, F: faixa(F, 700 + 1300 * np.exp(-((T - .2) / .1) ** 2), .7) * np.exp(-((T - .2) / .12) ** 2)) * .8
    for i in range(13): L = ale(.018, .06); a = ale(240, 760); g = onda(L, np.linspace(a, a * 1.7, n(L))) * np.hanning(n(L)) * ale(.2, .7); k = n(ale(0, .42)); y[k:k + len(g)] += g[:len(y) - k]
    return y
@som('b_agua_sofre', 3, .7)
def _(v): return soma((graos(.2, 9, (1300, 3300), (.003, .009), (.3, .9), None, (1, 2.3)), .8), (onda(.12, pontos(.12, (0, 380 + 40 * v), (1, 900))) * np.hanning(n(.12)), .5))
@som('b_agua_morre', 2, .8)
def _(v):
    d = .95; y = pinta(d, lambda T, F: faixa(F, 1700 * np.exp(-T * 3) + 280, .8) * np.exp(-T * 3.6)) * .8
    for i in range(26): L = ale(.02, .08); a = ale(190, 640) * (1 - i / 60); g = onda(L, np.linspace(a, a * 1.6, n(L))) * np.hanning(n(L)) * ale(.2, .7); k = n(min(d - .1, i * .034)); y[k:k + len(g)] += g[:len(y) - k]
    return y


@som('b_vazio_ataca', 3, .85)
def _(v): d = .7; return sala(soma((satura(voz(d, pontos(d, (0, 48 + 5 * v), (.6, 82), (1, 40)), [(0, 'u'), (.6, 'o'), (1, 'u')], 1, .4, .24, .6, .6, .55) * pontos(d, (0, 0), (.55, 1), (1, 0)), 1.7), .9), (pinta(d, lambda T, F: faixa(F, 350 + 1800 * (T / d) ** 2, .4) * (T / d) ** 1.4 * (T < .5)), .55)), .9, 2200, .3, .012, .5)
@som('b_vazio_sofre', 3, .75)
def _(v): d = .36; return sala(satura(voz(d, pontos(d, (0, 210 + 24 * v), (1, 76)), [(0, 'a'), (1, 'u')], .8, 1.2, .22, .8, .5) * pontos(d, (0, 0), (.08, 1), (1, 0)), 1.5), .7, 2400, .3, .01, .5)
@som('b_vazio_morre', 2, .95)
def _(v): d = 1.4; return sala(soma((satura(voz(d, pontos(d, (0, 150), (.2, 175), (1, 34)), [(0, 'a'), (.5, 'o'), (1, 'u')], .8, 1, .22, .68, .5, .4) * pontos(d, (0, 0), (.08, 1), (1, 0)), 1.6), .9), (pinta(d, lambda T, F: faixa(F, 2400 * np.exp(-T * 2.4) + 80, .5) * np.exp(-T * 2)), .5), (pancada(110, 30, .16), .8, .1)), 1.3, 2000, .32, .015, .45)


@som('b_verme_ataca', 2, .95)
def _(v): d = .95; return soma((satura(voz(d, pontos(d, (0, 44), (.4, 70 + 8 * v), (1, 36)), [(0, 'o'), (.4, 'a'), (1, 'u')], 1.3, .3, .26, .55, .7, .85) * pontos(d, (0, 0), (.3, 1), (.7, .7), (1, 0)), 2), 1), (graos(d, 30, (260, 1300), (.008, .03), (.1, .6), None, (1, 1.5)), .4))
@som('b_verme_morre', 1, 1.0)
def _(v): d = 1.7; return sala(soma((satura(voz(d, pontos(d, (0, 88), (.2, 104), (1, 26)), [(0, 'a'), (.5, 'o'), (1, 'u')], 1.3, .3, .26, .52, .7, .75) * pontos(d, (0, 0), (.06, 1), (1, 0)), 2), 1), (pancada(80, 28, .22), 1, 1.0), (graos(d, 50, (240, 1500), (.008, .03), (.1, .6), [(0, .5), (.6, 1), (1, .1)]), .4)), 1.1, 2000, .25, .012, .4)


@som('rugido', 3, 1.0)
def _(v): d = 1.7; f = 58 + 7 * v; return sala(soma((satura(voz(d, pontos(d, (0, f), (.18, f * 1.65), (.5, f * 1.45), (1, f * .7)), [(0, 'o'), (.2, 'a'), (.65, 'a'), (1, 'u')], 1.25, .24, .24, .62, .65, .8) * pontos(d, (0, 0), (.12, 1), (.6, .85), (1, 0)), 2.1), 1), (voz(d, pontos(d, (0, f * 2.5), (.2, f * 4), (1, f * 1.7)), [(0, 'a'), (1, 'o')], .9, .5, .22, .8) * pontos(d, (0, 0), (.16, 1), (1, 0)), .3), (pancada(80, 32, .3), .6, .08)), 1.8, 2600, .32, .02, .45)


# ===================================================================== passos, por tipo de chão
# 24/12: o Rone não gostou do "ploc ploc". O culpado era a nota (modos) da pedra e as gotas da água: no celular, que não toca
# grave, só elas apareciam. Agora nenhum passo tem nota: é o peso do calcanhar (grave e curto) e o roçar macio da sola, que
# chega em dois tempos (calcanhar e ponta). Ataque de 3 ms ou mais: sem estalo.
def sola(d, grave, agudo, meia, ataque=.003): return filtro(branco(d), 'bp', (grave, agudo)) * cai(d, ataque, meia)
def roca(d, grave, agudo, meio, larg): T = tempo(d); return filtro(branco(d), 'bp', (grave, agudo)) * np.exp(-((T - meio) / larg) ** 2) * (.55 + .6 * lento(d, 70))
def pisa(peso, calc, ponta, q=.075): return soma((pancada(*peso), .5), (calc, .8), (ponta, .42, q + ale(0, .022)))


@som('p_grama', 6, .4)
def _(v): return pisa((88, 52, .016, 1.1), roca(.15, 700, 3200, .035, .024), roca(.16, 900, 3800, .05, .030), .07)
@som('p_terra', 6, .4)
def _(v): return pisa((92, 52, .020, 1.2), sola(.08, 220, 1100, .015), roca(.12, 380, 1700, .035, .022))
@som('p_pedra', 6, .38)
def _(v): return pisa((90, 54, .015, 1.1), sola(.07, 260, 1350, .011), roca(.11, 480, 2100, .032, .020))
@som('p_areia', 6, .42)
def _(v): return pisa((80, 50, .018, 1.1), roca(.2, 1100, 4200, .045, .032), roca(.2, 1300, 4600, .06, .038), .085)
@som('p_madeira', 6, .4)
def _(v): return soma((pisa((112, 74, .022, 1.2), sola(.08, 200, 900, .016), roca(.11, 420, 1700, .032, .020)), 1), (filtro(modos(.12, 126 + 6 * v, [1, 2.3], .018), 'lp', 420), .22))
@som('p_agua', 6, .42)
def _(v): return soma((roca(.26, 320, 1500, .05, .040), .9), (roca(.3, 900, 3600, .10, .060), .32), (pancada(80, 50, .018, 1.1), .3))
@som('p_cinza', 6, .4)
def _(v): return pisa((84, 50, .017, 1.1), roca(.18, 600, 2400, .05, .034), roca(.18, 700, 2600, .06, .036), .08)
@som('p_osso', 6, .4)
def _(v): return soma((pisa((92, 54, .015, 1.1), sola(.07, 320, 1700, .010), roca(.11, 700, 2800, .030, .018)), 1), (graos(.1, 4, (900, 2400), (.0015, .004), (.1, .35), [(0, .4), (.3, 1), (1, 0)]), .3))


# ===================================================================== coisas do lugar, de vez em quando
@som('a_corvo', 3, .6)
def _(v):
    y = np.zeros(n(1.0)); k0 = 0
    for i in range(2 + v % 2): d = ale(.2, .28); f = ale(430, 520); g = satura(voz(d, pontos(d, (0, f * .9), (.3, f * 1.12), (1, f * .82)), [(0, 'a'), (1, 'e')], 1.4, .45, .16, 1.12, .35, .6) * pontos(d, (0, 0), (.12, 1), (.7, .8), (1, 0)), 2); k = n(k0); y[k:k + len(g)] += g[:len(y) - k]; k0 += ale(.3, .36)
    return sala(y, 1.2, 3000, .22, .02, .4)
@som('a_coruja', 2, .6)
def _(v): f = 372 + 30 * v; h = lambda d, a: (onda(d, f * (1 + .02 * np.sin(np.pi * tempo(d) / d))) + .18 * onda(d, 2 * f) + .1 * filtro(branco(d), 'bp', (f * .8, f * 2.4))) * np.sin(np.pi * tempo(d) / d) ** .7 * a; return sala(soma((h(.16, .8), 1), (h(.11, .5), 1, .3), (h(.62, 1), 1, .48)), 1.6, 1800, .3, .03, .4)
@som('a_lobo', 2, .6)
def _(v): d = 2.5; f = 262 + 26 * v; c = pontos(d, (0, f), (.16, f * 1.72), (.55, f * 1.62), (.8, f * 1.3), (1, f * .95)) * (1 + .008 * np.sin(2 * np.pi * 5.3 * tempo(d))); return sala(voz(d, c, [(0, 'u'), (.3, 'o'), (.7, 'u'), (1, 'u')], .12, .12, .2, .95) * pontos(d, (0, 0), (.14, 1), (.7, .8), (1, 0)), 2.6, 1700, .45, .05, .35)
@som('a_gaivota', 3, .55)
def _(v):
    y = np.zeros(n(1.25)); k0 = 0
    for i in range(3): d = ale(.2, .3); f = ale(950, 1150); g = voz(d, pontos(d, (0, f), (.25, f * 1.7), (1, f * 1.05)), [(0, 'i'), (.4, 'e'), (1, 'a')], .35, .3, .2, 1.3) * pontos(d, (0, 0), (.12, 1), (1, 0)); k = n(k0); y[k:k + len(g)] += g[:len(y) - k] * (1 - .2 * i); k0 += ale(.3, .4)
    return sala(y, .8, 4500, .15, .02, .4)
@som('a_gota', 5, .5)
def _(v): f = 780 + 190 * v; L = .05; g = onda(L, pontos(L, (0, f), (.3, f * .9), (1, f * 2.0))) * pontos(L, (0, 0), (.08, 1), (1, 0)); return sala(soma((g, 1), (filtro(branco(.02), 'bp', (2000, 7000)) * cai(.02, .0005, .003), .2), (modos(.2, f * 1.9, [1, 1.7], .03), .25, .035)), 2.0, 3600, .4, .02, .45)
@som('a_trovao', 2, .8)
def _(v): d = 3.4; return soma((pinta(d, lambda T, F: faixa(F, 60 + 260 * np.exp(-T * 1.8), 1.0) * np.exp(-T * .95) * np.minimum(1, T / .08), 2) * (.3 + 1.0 * lento(d, 5)), 1), (filtro(branco(.5), 'lp', 1400) * cai(.5, .01, .06), .25, .05))
@som('a_galho', 3, .5)
def _(v): return sala(soma((modos(.08, 820 + 120 * v, MADEIRA, .009), 1), (graos(.2, 12, (900, 3800), (.001, .006), (.2, .8), [(0, 1), (1, .1)]), .7)), .8, 2600, .22, .02, .4)
@som('a_sussurro', 4, .5)
def _(v): d = 1.5; b = list('aeiouxr'); seq = [(i / 7, b[(i * (v + 2) + v) % 7]) for i in range(8)]; s = _sil(d, 4.4 + .5 * v); return sala(voz(d, 100, seq, .2, 7, .17, 1.08) * s, 1.5, 3600, .4, .02, .4)
def _sil(d, hz): t = tempo(d); return np.clip(np.sin(2 * np.pi * hz * t / 2) ** 2 * 1.5 - .25, 0, 1) * np.sin(np.pi * t / d) ** .6
@som('a_tambor', 2, .7)
def _(v): y = soma(*[(pancada(96, 52, .13, 1.8), 1 if i % 3 == 0 else .55, x) for i, x in enumerate((0, .42, .63, .84, 1.26, 1.68)[:6 - v])]); return sala(filtro(y, 'lp', 420), 2.0, 700, .5, .05, .35)
@som('a_sino', 1, .7)
def _(v): return sala(modos(4.2, 98, SINO, .95), 3.0, 1500, .4, .05, .25)
@som('a_range', 3, .5)
def _(v): d = 1.0; return sala(range_madeira(d, 18 + 5 * v, 46, 330 + 50 * v) * np.sin(np.pi * tempo(d) / d), 1.0, 2400, .25, .02, .4)
@som('a_corrente', 2, .5)
def _(v): return sala(SONS['corrente'][1](v), 2.0, 2600, .45, .03, .35)
@som('a_pedrinhas', 3, .5)
def _(v): return sala(graos(.9, 16, (700, 2800), (.002, .01), (.1, .9), [(0, 1), (.5, .4), (1, .05)], (1, 1.8, 2.9)), 1.6, 2800, .35, .02, .4)
@som('a_sapo', 3, .5)
def _(v): d = .42; f = 58 + 9 * v; return voz(d, pontos(d, (0, f), (1, f * 1.25)), [(0, 'o'), (.5, 'e'), (1, 'o')], .25, .1, .12, 1.05) * np.sin(np.pi * tempo(d) / d) ** .5
@som('a_brasa', 4, .5)
def _(v): return graos(.35, 7, (900, 4600), (.001, .009), (.2, 1), [(0, 1), (1, .3)])
@som('a_carro', 2, .4)
def _(v): d = 1.4; return soma((range_madeira(d, 7, 9, 260) * .8, 1), (graos(d, 20, (400, 1700), (.004, .014), (.1, .6)), .5))
@som('a_martelo', 2, .5)
def _(v): return sala(soma(*[(modos(.5, 1250 + 60 * v, METAL, .09), .9 - .2 * i, i * .52) for i in range(3)]), 1.0, 2600, .4, .04, .35)
@som('a_gente', 4, .4)
def _(v): d = 1.6; f = 115 + 34 * v; b = list('aeou'); seq = [(i / 9, b[(i * 3 + v) % 4]) for i in range(10)]; return sala(filtro(voz(d, f * (1 + .16 * np.sin(2 * np.pi * 1.7 * tempo(d) + v)), seq, .15, .12, .18, 1 + .08 * (v % 2)) * _sil(d, 5 + .4 * v), 'lp', 1500), .9, 1400, .5, .03, .4)


# =====================================================================
IDX = [-1, -1, -1, -1, 2, 4, 6, 8]; PASSOS = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767]


def adpcm(x):
    p, i, out = 0, 0, bytearray(); meio = None
    for a in (np.clip(x, -1, 1) * 32000).astype(int).tolist():
        s = PASSOS[i]; d = a - p; c = 0
        if d < 0: c = 8; d = -d
        q = s >> 3
        if d >= s: c |= 4; d -= s; q += s
        if d >= s >> 1: c |= 2; d -= s >> 1; q += s >> 1
        if d >= s >> 2: c |= 1; q += s >> 2
        p = max(-32768, min(32767, p - q if c & 8 else p + q)); i = max(0, min(88, i + IDX[c & 7]))
        if meio is None: meio = c
        else: out.append(meio | c << 4); meio = None
    if meio is not None: out.append(meio)
    return bytes(out)


def faz(nome, v):
    E.semente(abs(hash_estavel(nome)) % 99991 + v * 131); return E.acaba(SONS[nome][1](v))


def hash_estavel(s):
    h = 7
    for c in s: h = (h * 31 + ord(c)) & 0x7fffffff
    return h


def forte(x):
    """quão alto soa: energia da janela de 100 ms mais forte, com o peso do ouvido (menos grave, mais médio-agudo)"""
    y = signal.sosfilt(signal.butter(2, 90, 'high', fs=SR, output='sos'), x); y = y + .58 * signal.sosfilt(signal.butter(1, 1600, 'high', fs=SR, output='sos'), y); m = n(.1); c = np.cumsum(np.concatenate([[0], y ** 2])); return np.sqrt(max(c[-1] / m, np.max(c[m:] - c[:-m]) / m) if len(c) > m else c[-1] / m)


def doma(y, teto=.20):
    """grave demais não se ouve no celular e, somado, vira ronco: sobe o corte até o grave (< 110 Hz) ficar em 20% do som"""
    def parte(x): P = np.abs(np.fft.rfft(x)) ** 2; F = np.fft.rfftfreq(len(x), 1 / SR); return P[F < 110].sum() / (P.sum() + 1e-12)
    fc = 45
    while parte(y) > teto and fc < 210: fc *= 1.18; y = signal.sosfilt(signal.butter(2, fc, 'high', fs=SR, output='sos'), y)
    return y


NAO_DOMA = ('coracao', 'caiu', 'subiu', 'raro', 'rugido', 'trombeta')
MEIO_DOMA = ('r_', 'k_fim', 'k_baque', 'passo_gigante', 'impacto')   # estes podem ter mais grave (até 38%)


def _um(q):
    y = faz(*q)
    if not q[0].startswith('a_') and q[0] not in NAO_DOMA: y = E.forca(doma(y, .38 if q[0].startswith(MEIO_DOMA) else .20))
    g = SONS[q[0]][2] * .30 / max(.05, forte(y)); x = signal.resample_poly(y, 1, 2); x = np.clip(x / max(1, np.max(np.abs(x))), -1, 1); return adpcm(x), len(x), min(2.2, g)


def fotos(nomes, saida, col=6):
    from PIL import Image, ImageDraw
    L = [(k, v) for k in nomes for v in range(SONS[k][0] if len(nomes) < 5 else 1)]; W, H = 190, 128; im = Image.new('RGB', (W * col, H * ((len(L) + col - 1) // col)), (12, 12, 18)); dr = ImageDraw.Draw(im)
    for i, (k, v) in enumerate(L):
        x = faz(k, v); f, t, Z = signal.stft(x, SR, nperseg=1024, noverlap=768); S = 20 * np.log10(np.abs(Z) + 1e-6); ly = np.exp(np.linspace(np.log(12000), np.log(50), 84)); lx = np.linspace(0, S.shape[1] - 1, W - 6); q = S[np.searchsorted(f, ly).clip(0, len(f) - 1)][:, lx.astype(int)]; q = ((q - q.max() + 62) / 62).clip(0, 1)
        rgb = np.stack([(q ** .7) * 255, (q ** 1.5) * 220, 70 * (1 - q) + 120 * q ** 3], -1).astype(np.uint8); X, Y = (i % col) * W + 3, i // col * H; im.paste(Image.fromarray(rgb), (X, Y + 14)); e = np.abs(x); m = len(e) // (W - 6) + 1
        for a in range(0, len(e) // m): h = e[a * m:(a + 1) * m].max() * 13; dr.line([(X + a, Y + 113 - h), (X + a, Y + 113 + h)], fill=(120, 220, 170))
        dr.text((X, Y + 1), f'{k}{v if len(nomes) < 5 else ""} {len(x) / SR:.2f}s', fill=(235, 235, 235))
    im.save(saida)


import habilidades as _H   # as assinaturas das habilidades e a montaria
SONS.update(_H.LISTA)
import luta as _L   # 25/12: golpes, Kravenox, urros dos chefes e chamado dos bichos (por cima dos antigos)
SONS.update(_L.LISTA)


if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'ver': fotos(sys.argv[3:] if len(sys.argv) > 3 else list(SONS), sys.argv[2]); sys.exit()
    from concurrent.futures import ProcessPoolExecutor
    aqui = os.path.dirname(os.path.abspath(__file__)); dest = os.path.join(aqui, '../../3d/som'); os.makedirs(dest, exist_ok=True)
    trab = [(k, v) for k in SONS for v in range(SONS[k][0])]
    with ProcessPoolExecutor() as ex: feitos = list(ex.map(_um, trab, chunksize=2))
    bin_, idx, tot = bytearray(), {}, 0
    for (k, v), (b, m, g) in zip(trab, feitos): idx.setdefault(k, []).append([len(bin_), m, round(float(g), 2)]); bin_ += b; tot += m
    open(os.path.join(dest, 'banco.bin'), 'wb').write(bin_); open(os.path.join(dest, 'banco.js'), 'w').write('// Gerado por scripts/som/banco.py: não editar. nome: [[começo no banco.bin, amostras a 24 kHz, volume], ...]\nconst SOM_BANCO = ' + json.dumps(idx, separators=(',', ':')) + ';\n')
    print(len(SONS), 'sons,', len(trab), 'variações,', round(tot / 24000, 1), 's,', len(bin_) // 1024, 'KB')
