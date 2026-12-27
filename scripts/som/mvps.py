"""👑 A voz de cada MVP (27/12, o Rone: "agora os Mvp tem barulhos??", "Tipo o q foi feito no limiar"; depois, "Termina e faz tudo").
   Antes os quatro chefes de campo (3d/chefes.js) usavam o urro da família, e as duas larvas tinham o mesmo. Agora cada um tem a sua voz, tirada só
   do que o jogo já conta dele (nenhum fala palavra: nem o livro nem o jogo dão fala a eles):
     mae     Larva-Mãe               o gemido molhado de quem chama, e os filhotes respondem ("O que dorme lá dentro sonha com a mãe")
     raiz    Raiz Petrificada        madeira que virou pedra apertando em três puxões, e o vento no crânio ("apertou tanto que virou pedra, e nem assim soltou")
     cristal Guerreiro Cristalizado  um homem preso no cristal: soluça e grita, as vozes dos outros sussurram e o coração bate ("O coração, não")
     fogo    Larva Incendiária       a pressão chiando, a chama que sai de uma vez e as brasas no fim (ela "cospe brasas")
   Cada um tem: a voz inteira (_urro), o esforço do golpe especial (_golpe), a mordida (_ataca), a dor (_dor), o chamado de longe (_chama) e a morte (_morre).
   Um banco por chefe (3d/som/mvp_<nome>.bin), que só desce quando a pessoa chega perto dele.
   python3 scripts/som/mvps.py                 gera os quatro bancos e o 3d/som/mvps.js
   python3 scripts/som/mvps.py ver foto.png    desenha os sons        python3 scripts/som/mvps.py ouvir pasta    um .wav de cada som"""
from luta import *
import estudio as E, numpy as np, json, os, sys, wave
from scipy import signal
LISTA = {}; AQUI = os.path.dirname(os.path.abspath(__file__))


def som(nome, var=1, vol=1.0):
    def d(f): LISTA[nome] = (var, f, vol); return f
    return d


# --------------------------------------------------------------------- peças
def bolhas(d, k, f=(170, 760), dens=((0, .4), (.4, 1), (1, .3)), meia=(.012, .04), sobe=1.5):
    """carne molhada: cada bolha é um tom curtinho que sobe enquanto estoura (sem estalo: entra e sai em sino)"""
    y = np.zeros(n(d)); g = np.linspace(0, 1, 400); c = np.cumsum(np.interp(g, [q[0] for q in dens], [q[1] for q in dens])); u = np.interp(E.R.random(k), c / c[-1], g)
    for x in u:
        m = np.exp(ale(np.log(meia[0]), np.log(meia[1]))); L = m * 5; t = tempo(L); f0 = np.exp(ale(np.log(f[0]), np.log(f[1]))); q = np.sin(2 * np.pi * np.cumsum(f0 * (1 + (sobe - 1) * (t / L) ** 1.6)) / SR + ale(0, 6)) * np.sin(np.pi * np.minimum(1, t / L) ** .6) ** 1.5 * (120 / f0) ** .25; i = int(x * d * SR); q = q[:len(y) - i]; y[i:i + len(q)] += q * ale(.25, 1)
    return p(y)


def filhote(d, f, sobe=1.35):
    """a larvinha: um pio molhado, curto, que sobe no fim"""
    t = tempo(d); w = f * (1 - .12 * np.sin(np.pi * t / d) + (sobe - 1) * (t / d) ** 2) * (1 + .03 * np.sin(2 * np.pi * 31 * t)); y = np.sin(2 * np.pi * np.cumsum(w) / SR); y = y + .45 * np.sin(4 * np.pi * np.cumsum(w) / SR) + .3 * p(pinta(d, lambda T, F: faixa(F, np.interp(T, t[::240], w[::240]) * 2.1, .2), 0)); return p(satura(y, 1.3)) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .8


def ninhada(d, ini, k, f=(620, 1050), forte=(.5, 1), some=0):
    """vários filhotes espalhados a partir de ini; some = 1 faz irem calando um a um"""
    y = np.zeros(n(d))
    for i in range(k):
        u = i / max(1, k - 1); L = ale(.08, .17); q = filhote(L, np.exp(ale(np.log(f[0]), np.log(f[1]))) * (1 - .25 * u * some), 1.4 - .7 * some * u); j = n(ini + (d - ini - .25) * (u ** (.75 if some else 1)) + ale(-.03, .03)); q = q[:max(0, len(y) - j)]; y[j:j + len(q)] += q * ale(*forte) * (1 - .55 * u * some)
    return y


def lamento(d, f, boca, e, tam=.8, rouco=.45, ar=.25, vib=.018):
    """voz comprida e triste, com a garganta quase lisa"""
    t = tempo(d); return p(voz(d, env(d, *f) * (1 + vib * np.sin(2 * np.pi * 4.6 * t + 1) * np.minimum(1, t / .5)), boca, rouco, ar, .19, tam, .15, .15)) * env(d, *e)


def quebra(forte=1, f=92):
    """a pedra que racha: peso macio e lascas (nada de estalo)"""
    return soma((massa(f, .5, .08, 2, .8), 1), (entulho(.7, 24, (230, 1900), ((0, 1), (.25, .5), (1, .04)), (.007, .026)), .8, .01), (fole(.34, [(0, 1700), (.3, 900), (1, 300)], .08, .6), .35)) * forte


def puxao(d, v=0, forte=1, alto=1.0):
    """raiz de pedra torcendo: a fibra prende e solta em pulsos, cada vez mais juntos (de matraca até quase nota), e cada pulso acende a madeira oca"""
    t = tempo(d); fr = np.interp(t / d, [0, .7, .9, 1], [11 + 2 * v, 74 + 7 * v, 96 + 8 * v, 40]) * (1 + .16 * E._treme(d, 1700)); ph = np.cumsum(np.maximum(fr, 6)) / SR; q = ph % 1; s = np.exp(-q * 8) * np.minimum(1, q / .14) * (.55 + .45 * np.abs(E._treme(d, 1300))); x = filtro(s, 'hp', 60) + branco(d) * .10 * s
    y = sum(g * p(ressoa(x, h * alto * (1 + .02 * v), k)) for h, k, g in ((236, 7, .4), (415, 11, .8), (690, 13, 1), (1130, 15, 1), (1840, 16, .8), (2900, 14, .42))); return p(filtro(satura(p(y), 1.7), 'lp', 4200)) * env(d, (0, 0), (.12, .55), (.74, 1), (1, 0)) * forte


def oco(d, f, e, tam=.62):
    """o vento passando no crânio: quase só ar, com a boca fechando e abrindo"""
    a = p(voz(d, env(d, *f), [(0, 'u'), (.45, 'o'), (1, 'u')], .9, 2.6, .15, tam, .5, .4)); b = fole(d, [(0, 260), (.5, 520), (1, 230)], .5, .24, 1.2); return p(a + .6 * b) * env(d, *e)


def cristais(d, k, f=(1300, 4300), dens=((0, 1), (.4, .4), (1, .05)), meia=(.03, .11)):
    """cacos de cristal: vidro pequeno com o ataque arredondado"""
    y = np.zeros(n(d)); g = np.linspace(0, 1, 400); c = np.cumsum(np.interp(g, [q[0] for q in dens], [q[1] for q in dens])); u = np.interp(E.R.random(k), c / c[-1], g)
    for x in u:
        m = np.exp(ale(np.log(meia[0]), np.log(meia[1]))); L = m * 5; q = modos(L, np.exp(ale(np.log(f[0]), np.log(f[1]))), VIDRO[:3], m) * np.minimum(1, tempo(L) / .0035); i = int(x * d * SR); q = q[:len(y) - i]; y[i:i + len(q)] += q * ale(.2, 1)
    return p(filtro(y, 'lp', 6500))


def canta(x, f0, q=38, razoes=(1, 1.5, 2.32, 3.1, 4.25)):
    """o cristal em volta canta junto com a voz: ressonadores afinados que só soam quando ela soa"""
    return p(sum(p(ressoa(x, f0 * r, q)) * .8 ** i for i, r in enumerate(razoes)))


def preso(x):
    """a voz dentro do cristal: reflexos curtíssimos, como falar dentro de um copo grosso"""
    y = x.copy()
    for ms, g in ((4.3, .55), (7.9, -.42), (12.7, .33), (19.1, -.22)): k = int(ms / 1000 * SR); y[k:] += x[:-k] * g
    return p(y)


_G = {}
def gente(n_):
    """fala crua de um programa livre de voz (scripts/som/vozes, a mesma do Guardião), só como matéria-prima dos sussurros: sai de trás para a frente, ninguém entende palavra"""
    if n_ not in _G: w = wave.open(f'{AQUI}/vozes/{n_}.wav'); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; _G[n_] = p(signal.resample_poly(x, SR, w.getframerate()))[::-1]
    return _G[n_]


def sussurros(d, e, v=0):
    """os outros presos nos cristais: muitas vozes ao mesmo tempo, sem palavra"""
    y = np.zeros(n(d))
    for i, k in enumerate(('entra1_santa', 'volta1_alex', 'fica_santa', 'entra2_alex', 'volta2_santa')):
        x = gente(k); Z = signal.stft(x, SR, nperseg=1024, noverlap=768)[2]; q = signal.istft(signal.fftconvolve(np.abs(Z), np.ones((9, 1)) / 9, 'same') * np.exp(2j * np.pi * E.R.random(Z.shape)), SR, nperseg=1024, noverlap=768)[1]; q = p(np.tile(q, 6)); j = int(ale(0, len(x))); y += q[j:j + len(y)] * ale(.5, 1)
    return p(filtro(y, 'bp', (900, 4200))) * env(d, *e)


def coracao(d, ini, k, passo=.62, f=104):
    """o coração do guerreiro: dois toques macios por batida"""
    y = np.zeros(n(d))
    for i in range(k):
        for a, g in ((0, 1), (.17, .7)): q = massa(f, .3, .045, 1.8, .9) * g; j = n(ini + i * passo + a); q = q[:max(0, len(y) - j)]; y[j:j + len(q)] += q
    return y


def chama(d, f=(320, 900, 380), e=((0, 0), (.1, 1), (.6, .7), (1, 0)), hz=1900):
    """fogo que sai com força: ruído que treme rápido, com o meio aberto (é o que o celular toca)"""
    g = pinta(d, lambda T, F: faixa(F, np.interp(T, [0, d * .2, d], f), .75) + .5 * faixa(F, np.interp(T, [0, d * .2, d], [q * 2.7 for q in f]), .6), .7); return p(satura(p(g) * (.35 + .65 * np.minimum(1.6, np.abs(E._treme(d, hz)))) * env(d, *e), 1.8))


def chiado(d, f=(1500, 4200), e=((0, 0), (.85, 1), (1, .2)), grao=420):
    """vapor preso saindo por uma fresta"""
    g = pinta(d, lambda T, F: faixa(F, np.interp(T, [0, d], f), .3) + .35 * faixa(F, np.interp(T, [0, d], f) * .52, .3), 0); return p(p(g) * (.6 + .4 * np.minimum(1.5, np.abs(E._treme(d, grao))))) * env(d, *e)


def brasas(d, k, dens=((0, 1), (.4, .4), (1, .1))): return entulho(d, k, (900, 3600), dens, (.0035, .011))


def guincho(d, f, e, tam=1.0):
    """a garganta da larva de fogo: aguda e rasgada, tremendo como asa de inseto"""
    t = tempo(d); y = urro(d, f, [(0, 'e'), (.3, 'x'), (.7, 'e'), (1, 'r')], e, tam, 1.6, .35, 1, 1.0, 2.4, .8); return p(y * (.62 + .38 * np.sin(2 * np.pi * np.cumsum(np.interp(t / d, [0, .35, 1], [30, 58, 24])) / SR)))


SOBE = [(0, 0), (.13, .9), (.45, 1), (.72, .72), (1, 0)]


# ===================================================================== 👑 Larva-Mãe
@som('mae_urro', 3, 1.0)
def _(v):
    d = (2.5, 2.9, 2.3)[v]; f = (58, 52, 64)[v]; g = urro(d, [(0, f * .85), (.2, f * 1.55), (.42, f * 1.35), (.6, f * 1.8), (1, f * .7)], [(0, 'u'), (.22, 'o'), (.42, 'u'), (.62, 'o'), (1, 'u')], SOBE, .56, 1.1, .7, .55, .5, 2.1, .6)
    m = lamento(d, [(0, f * 2.4), (.22, f * 3.3), (.42, f * 2.9), (.62, f * 3.75), (1, f * 2.2)], [(0, 'u'), (.25, 'o'), (.45, 'u'), (.65, 'o'), (1, 'u')], SOBE, .74); b = bolhas(d, 46, (190, 820)); b = b * env(d, (0, .3), (.4, 1), (1, .3))
    return palco(soma((g, .8), (m, .85), (b, .42), (ninhada(d + .75, d * .62, 7), .30)), 1.5, 2300, .32, .025)
@som('mae_golpe', 2, .95)
def _(v): d = 1.15; f = 62 + 7 * v; return palco(soma((urro(d, [(0, f * .9), (.7, f * 1.9), (1, f * 1.5)], [(0, 'u'), (.6, 'o'), (1, 'a')], [(0, 0), (.25, .55), (.78, 1), (1, 0)], .6, 1.2, .6, .7, .5, 2.2, .6), .85), (lamento(d, [(0, f * 2.2), (.75, f * 4), (1, f * 3.3)], [(0, 'u'), (.7, 'o'), (1, 'a')], [(0, 0), (.3, .5), (.8, 1), (1, 0)], .76, .7), .6), (bolhas(d, 26, (220, 980), ((0, .3), (.8, 1), (1, .4))), .5)), 1.0, 2400, .28, .02)
@som('mae_ataca', 3, .8)
def _(v): d = .5 + .05 * v; f = 84 + 10 * v; return palco(soma((urro(d, [(0, f), (.3, f * 1.6), (1, f * .8)], [(0, 'o'), (.4, 'a'), (1, 'u')], [(0, 0), (.2, 1), (1, 0)], .66, 1.2, .5, .7, .5, 2, .6), .8), (bolhas(d, 12, (260, 1000), ((0, 1), (1, .3))), .6), (massa(150, .22, .036, 1.7, .9), .4, .1)), .6, 2400, .24)
@som('mae_dor', 3, .7)
def _(v): d = .55; f = 200 + 24 * v; return palco(soma((lamento(d, [(0, f * 1.35), (.25, f * 1.6), (1, f * .8)], [(0, 'o'), (.4, 'u'), (1, 'u')], [(0, 0), (.12, 1), (1, 0)], .8, .9, .35), .8), (bolhas(d, 14, (300, 1100), ((0, 1), (1, .2))), .55)), .6, 2500, .26)
@som('mae_chama', 3, .8)
def _(v): d = 1.5; f = (150, 168, 136)[v]; return palco(soma((lamento(d, [(0, f), (.35, f * 1.32), (.55, f * 1.18), (1, f * .86)], [(0, 'u'), (.4, 'o'), (1, 'u')], [(0, 0), (.3, 1), (.7, .7), (1, 0)], .74, .35, .3), .8), (bolhas(d, 18, (180, 700)), .3), (ninhada(d + .5, d * .8, 3 + v, (650, 980)), .26)), 1.3, 2200, .34, .02)
@som('mae_morre', 1, 1.0)
def _(v):
    d = 3.2; f = 66; g = urro(d, [(0, f * 1.7), (.12, f * 2), (.5, f * 1.2), (1, f * .42)], [(0, 'a'), (.3, 'o'), (.7, 'u'), (1, 'u')], [(0, 0), (.06, 1), (.5, .8), (1, 0)], .56, 1.2, .7, .7, .5, 2.2, .6); m = lamento(d, [(0, f * 3.8), (.12, f * 4.3), (.45, f * 3), (1, f * 1.5)], [(0, 'a'), (.3, 'o'), (1, 'u')], [(0, 0), (.06, 1), (.5, .75), (1, 0)], .74, .6)
    return palco(soma((g, .8), (m, .9), (bolhas(d, 70, (150, 800), ((0, .4), (.7, 1), (1, .7))), .45), (massa(84, .9, .16, 2.1, .7), .8, 2.75), (ninhada(4.6, .8, 11, (560, 980), (.5, 1), 1), .36)), 1.7, 2200, .34, .03)


# ===================================================================== 👑 Raiz Petrificada
@som('raiz_urro', 3, 1.0)
def _(v):
    a = (.72, .8, .66)[v]; L = []; t = 0
    for i, k in enumerate((.55, .75, 1)): d = a * (.85 + .25 * i); L += [(puxao(d, v, k), .95, t + .001), (quebra(.35 + .2 * i, 108 - 10 * i), .8, t + d * .82)]; t += d * .86
    d = t + 1.1; f = 41 + 4 * v; return palco(soma(*L, (oco(d, [(0, f), (.6, f * 1.5), (.75, f * 1.7), (1, f * .7)], [(0, 0), (.3, .45), (.68, 1), (1, 0)]), .42), (urro(1.5, [(0, f * 1.2), (.2, f * 1.75), (1, f * .7)], [(0, 'o'), (.3, 'a'), (1, 'u')], [(0, 0), (.14, 1), (.6, .7), (1, 0)], .62, 1.5, .5, 1, 1.2, 2.5, .8), .42, t - .25)), 1.3, 2800, .22, .022)
@som('raiz_golpe', 2, .95)
def _(v): d = 1.1; return palco(soma((puxao(d, 1 + v, 1, 1.08), 1), (oco(d, [(0, 46), (.8, 88), (1, 70)], [(0, 0), (.8, 1), (1, 0)]), .3), (quebra(.7, 104), .7, .92)), 1.0, 2800, .2, .018)
@som('raiz_ataca', 3, .8)
def _(v): d = .42 + .04 * v; return palco(soma((puxao(d, 2 + v, 1, 1.25), .9), (quebra(.6, 128 + 8 * v), .75, d * .62)), .6, 2200, .24)
@som('raiz_dor', 3, .72)
def _(v): d = .6; return palco(soma((quebra(.9, 136 + 10 * v), .9), (oco(d, [(0, 92 + 8 * v), (1, 52)], [(0, 0), (.15, 1), (1, 0)], .72), .7), (puxao(.4, 3, .7, 1.4), .4, .1)), .7, 2300, .26)
@som('raiz_chama', 3, .8)
def _(v): d = 1.7 + .1 * v; return palco(soma((puxao(d, v, .9, .84), .8), (oco(d + .3, [(0, 38 + 4 * v), (.5, 56), (1, 36)], [(0, 0), (.5, 1), (1, 0)]), .6), (entulho(d, 9, (260, 1300), ((0, .2), (.7, 1), (1, .4)), (.008, .026)), .25)), 1.3, 1900, .34, .025)
@som('raiz_morre', 1, 1.0)
def _(v):
    L = []; t = 0
    for i in range(4): d = .62 - .08 * i; L += [(puxao(d, 1 + i, .8 + .1 * i, 1 + .09 * i), .8, t + .001), (quebra(.6 + .15 * i, 118 - 9 * i), .9, t + d * .8)]; t += d * .84
    return palco(soma(*L, (oco(3.4, [(0, 72), (.2, 86), (.6, 50), (1, 22)], [(0, 0), (.12, .8), (.55, 1), (1, 0)]), .8), (urro(1.9, [(0, 74), (.15, 82), (1, 26)], [(0, 'a'), (.5, 'o'), (1, 'u')], [(0, 0), (.08, 1), (.5, .7), (1, 0)], .5, 1.4, .75, 1, .8, 2.5, .7), .6, t - .5), (entulho(2.4, 110, (150, 1500), ((0, .6), (.25, 1), (1, .05)), (.01, .042)), .85, t), (massa(68, 1.2, .22, 2.3, .7), .9, t + .35)), 2.2, 1900, .36, .035)


# ===================================================================== 👑 Guerreiro Cristalizado
def _grito(d, f, boca, e, tam=.93, rouco=.7): return preso(satura(p(voz(d, env(d, *f) * (1 + .014 * np.sin(2 * np.pi * 5.6 * tempo(d))), boca, rouco, .32, .17, tam, .12, .25)), 1.9) * env(d, *e))
def _soluco(f, d=.2): return _grito(d, [(0, f * 1.12), (.4, f * 1.25), (1, f * .9)], [(0, 'u'), (.5, 'a'), (1, 'u')], [(0, 0), (.3, 1), (1, 0)], .95, 1.0)
@som('cristal_urro', 3, 1.0)
def _(v):
    f = (142, 128, 156)[v]; d = (1.7, 1.95, 1.55)[v]; g = _grito(d, [(0, f), (.16, f * 1.7), (.5, f * 1.58), (.7, f * 1.42), (1, f * .8)], [(0, 'o'), (.18, 'a'), (.62, 'a'), (.8, 'o'), (1, 'u')], [(0, 0), (.13, 1), (.6, .9), (1, 0)]); x = soma((_soluco(f), .5, .001), (_soluco(f * 1.06), .62, .27), (g, 1, .56)); D = len(x) / SR + .7
    return palco(soma((x, .85), (canta(np.pad(x, (0, n(.7))), f * 5.05), .42), (cristais(D, 20, (1500, 4200), ((0, .1), (.35, 1), (.6, .3), (1, .1))), .20), (sussurros(D, [(0, .15), (.4, .5), (.75, 1), (1, 0)]), .22), (coracao(D, 0, 2, .56), .5)), 1.9, 3000, .38, .03)
@som('cristal_golpe', 2, .95)
def _(v): d = 1.05; f = 150 + 14 * v; g = _grito(d, [(0, f * .85), (.75, f * 1.85), (1, f * 1.5)], [(0, 'u'), (.55, 'o'), (.8, 'a'), (1, 'a')], [(0, 0), (.3, .4), (.8, 1), (1, 0)]); return palco(soma((g, .9), (canta(np.pad(g, (0, n(.4))), f * 4.7), .5), (cristais(1.3, 16, (1700, 4600), ((0, .1), (.75, 1), (1, .2))), .26)), 1.2, 3000, .32, .02)
@som('cristal_ataca', 3, .8)
def _(v): d = .4; f = 168 + 14 * v; g = _grito(d, [(0, f), (.3, f * 1.35), (1, f * .85)], [(0, 'o'), (.4, 'a'), (1, 'o')], [(0, 0), (.18, 1), (1, 0)]); return palco(soma((g, .85), (canta(np.pad(g, (0, n(.3))), f * 4.4), .4), (fole(.22, [(0, 900), (.5, 2300), (1, 800)], .5, .5), .3, .05), (cristais(.5, 6, (1900, 4300)), .2, .12)), .7, 3000, .28)
@som('cristal_dor', 3, .72)
def _(v): f = 176 + 16 * v; x = soma((_soluco(f, .26), 1, .001), (_soluco(f * .88, .2), .55, .27)); return palco(soma((x, .85), (canta(np.pad(x, (0, n(.3))), f * 4.6), .4), (cristais(.6, 9, (1700, 4300)), .3)), .8, 3000, .3)
@som('cristal_chama', 3, .78)
def _(v):
    d = 2.0; f = (124, 138, 116)[v]; g = _grito(1.1, [(0, f), (.3, f * 1.2), (1, f * .8)], [(0, 'u'), (.4, 'o'), (1, 'u')], [(0, 0), (.3, 1), (1, 0)], .95, .45); x = soma((_soluco(f * 1.1), .4, .001), (g, .8, .34)); x = np.pad(x, (0, max(0, n(d) - len(x))))
    return palco(soma((x, .7), (canta(x, f * 5.3), .4), (sussurros(d, [(0, 0), (.5, 1), (1, 0)]), .28), (coracao(d, .1, 3, .62), .5)), 1.6, 2700, .4, .025)
@som('cristal_morre', 1, 1.0)
def _(v):
    f = 150; g = _grito(1.5, [(0, f * 1.6), (.1, f * 1.9), (.5, f * 1.4), (1, f * .7)], [(0, 'a'), (.5, 'a'), (1, 'o')], [(0, 0), (.06, 1), (.55, .8), (1, 0)]); alivio = p(voz(1.5, env(1.5, (0, f * .95), (1, f * .62)), [(0, 'a'), (.4, 'a'), (1, 'u')], .3, 1.6, .17, .95)) * env(1.5, (0, 0), (.2, 1), (1, 0)); D = 4.6
    return palco(soma((g, .95), (canta(np.pad(g, (0, n(1.2))), f * 5.05, 60), .5), (quebra(.8, 128), .7, 1.32), (cristais(2.2, 90, (1100, 4600), ((0, 1), (.2, .6), (1, .03)), (.03, .15)), .55, 1.34), (alivio, .5, 2.2), (sussurros(D, [(0, .1), (.3, .6), (.55, 1), (1, 0)]), .26), (coracao(D, .4, 4, .74), .5)), 2.2, 3000, .38, .03)


# ===================================================================== 👑 Larva Incendiária
@som('fogo_urro', 3, 1.0)
def _(v):
    a = (.6, .72, .5)[v]; d = (1.7, 1.9, 1.55)[v]; f = (170, 152, 190)[v]; return palco(soma((chiado(a + .1, (1300, 4300)), .5), (guincho(d, [(0, f * .8), (.14, f * 1.95), (.5, f * 1.7), (1, f * .8)], [(0, 0), (.09, 1), (.55, .8), (1, 0)]), .8, a), (chama(d + .3, (300, 950, 330)), .85, a - .04), (massa(120, .5, .08, 1.9, .9), .5, a), (brasas(d + .8, 40, ((0, .2), (.4, 1), (1, .15))), .3, a + .2)), 1.3, 3000, .28, .018)
@som('fogo_golpe', 2, .95)
def _(v): d = 1.1; f = 180 + 18 * v; return palco(soma((chiado(d, (1200, 4600), ((0, 0), (.9, 1), (1, 0))), .8), (guincho(d, [(0, f * .7), (.85, f * 1.9), (1, f * 1.7)], [(0, 0), (.35, .4), (.88, 1), (1, 0)]), .6), (chama(.5, (420, 1100, 500)), .6, .82)), .9, 3000, .26, .015)
@som('fogo_ataca', 3, .8)
def _(v): d = .42; f = 215 + 20 * v; return palco(soma((guincho(d, [(0, f), (.3, f * 1.6), (1, f * .8)], [(0, 0), (.16, 1), (1, 0)]), .75), (chama(.42, (520, 1200, 480), ((0, 0), (.12, 1), (1, 0))), .7, .04), (brasas(.5, 7), .25, .1)), .55, 3100, .24)
@som('fogo_dor', 3, .7)
def _(v): d = .4; f = 290 + 30 * v; return palco(soma((guincho(d, [(0, f * 1.2), (.3, f * 1.5), (1, f * .8)], [(0, 0), (.12, 1), (1, 0)], 1.1), .8), (chiado(.45, (3400, 1700), ((0, 0), (.12, 1), (1, 0))), .5)), .5, 3200, .24)
@som('fogo_chama', 3, .74)
def _(v): d = 1.5; f = 128 + 14 * v; return palco(soma((guincho(d, [(0, f), (.4, f * 1.3), (1, f * .85)], [(0, 0), (.35, .8), (1, 0)], .95), .5), (chiado(d, (1700, 2700), ((0, 0), (.6, 1), (1, 0)), 900), .42), (chama(d, (300, 520, 300), ((0, 0), (.5, 1), (1, 0)), 2600), .5), (brasas(d, 14, ((0, .3), (1, 1))), .3)), .9, 2700, .3, .02)
@som('fogo_morre', 1, 1.0)
def _(v):
    d = 1.9; f = 210; return palco(soma((guincho(d, [(0, f * 1.6), (.1, f * 1.9), (.45, f * 1.3), (1, f * .5)], [(0, 0), (.05, 1), (.5, .75), (1, 0)]), .8), (chama(2.2, (420, 1200, 260), ((0, 0), (.06, 1), (.4, .7), (1, 0))), .8), (massa(104, .8, .13, 2.1, .9), .7, 1.7), (chama(1.1, (300, 700, 220), ((0, 0), (.1, 1), (1, 0))), .6, 1.72), (chiado(2.4, (4200, 1100), ((0, 0), (.12, 1), (.5, .45), (1, 0)), 700), .55, 1.8), (brasas(2.8, 46, ((0, 1), (.4, .5), (1, .05))), .36, 1.8)), 1.6, 2700, .3, .025)


BANCOS = {'mae': 'mvp_mae', 'raiz': 'mvp_raiz', 'cristal': 'mvp_cristal', 'fogo': 'mvp_fogo'}
if __name__ == '__main__':
    import banco as B; B.SONS.update(LISTA); dest = os.path.join(AQUI, '../../3d/som'); B.MEIO_DOMA = B.MEIO_DOMA + tuple(k + q for k in BANCOS for q in ('_urro', '_morre', '_golpe'))
    if len(sys.argv) > 2 and sys.argv[1] == 'ver': B.fotos(sys.argv[3:] or list(LISTA), sys.argv[2], 6); sys.exit()
    from concurrent.futures import ProcessPoolExecutor
    trab = [(k, v) for k in LISTA for v in range(LISTA[k][0])]
    with ProcessPoolExecutor() as ex: feitos = list(ex.map(B._um, trab))
    idx, bins = {}, {b: bytearray() for b in BANCOS.values()}
    for (k, v), (b, m, g) in zip(trab, feitos): q = BANCOS[k.split('_')[0]]; idx.setdefault('mvp_' + k, []).append([len(bins[q]), m, round(float(g), 2), q]); bins[q] += b
    for q, b in bins.items(): open(os.path.join(dest, q + '.bin'), 'wb').write(b); print(q, len(b) // 1024, 'KB')
    open(os.path.join(dest, 'mvps.js'), 'w', encoding='utf8').write('// Gerado por scripts/som/mvps.py: não editar. nome: [[começo no .bin, amostras a 24 kHz, volume, banco], ...]\nObject.assign(SOM_BANCO, ' + json.dumps(idx, separators=(',', ':')) + ');\n')
