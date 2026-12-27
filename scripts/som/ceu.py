"""🐉 As vozes do céu vivo (25/12, o Rone: "uns dragão passando de vez em quando, uns grifos, águias, gárgulas [...] e faz o som deles rugindo").
   Fica num banco à parte (3d/som/ceu.bin), que só desce quando o primeiro bicho vai aparecer: a entrada do jogo não pesa.
   python3 scripts/som/ceu.py      python3 scripts/som/ceu.py ver saida.png"""
from luta import *
import estudio as E, luta as _luta, numpy as np, json, os, sys
LISTA = {}


def som(nome, var=1, vol=1.0):
    def d(f): LISTA[nome] = (var, f, vol); return f
    return d


def vale(x, voltas=((.36, .34, 1500), (.79, .20, 1050), (1.31, .11, 760))):
    """o eco de céu aberto: o som bate nos morros e volta, cada vez mais escuro"""
    y = np.concatenate([x, np.zeros(n(voltas[-1][0] + .25))]); r = y.copy()
    for s, g, f in voltas: k = n(s); q = filtro(y, 'lp', f); r[k:] += q[:len(q) - k] * g * 1.7
    return E._fim(r)


def grito(d, f, trem=26, ar=.35, rouco=.12):
    """ave de rapina: um tom fino que sobe e cai, com a garganta tremendo e o ar por cima"""
    t = tempo(d); w = env(d, *f) * (1 + .018 * np.sin(2 * np.pi * trem * t) + rouco * .08 * E._treme(d, 180)); fase = 2 * np.pi * np.cumsum(w) / SR; y = np.sin(fase) + .42 * np.sin(2 * fase) + .2 * np.sin(3 * fase) + .1 * np.sin(4 * fase); y *= .72 + .28 * np.sin(2 * np.pi * trem * t + 1)
    a = pinta(d, lambda T, F: faixa(F, np.interp(T, t[::480], w[::480]), .16), 0); return p(satura(p(y), 1.5) + ar * p(a))


@som('ceu_dragao', 3, 1.0)
def _(v):
    d = (3.0, 3.4, 2.7)[v]; f = 54 + 6 * v; e = [(0, 0), (.05, 1), (.5, .92), (.78, .46), (1, 0)]
    g = urro(d, [(0, f * .9), (.09, f * 2.15), (.32, f * 1.95), (.64, f * 1.5), (1, f * .62)], [(0, 'o'), (.1, 'a'), (.5, 'a'), (.8, 'o'), (1, 'u')], e, .52, 1.35, .7, .95, .5, 2.6, .8)
    h = filtro(urro(d * .86, [(0, f * 5), (.12, f * 9.4), (.4, f * 8.2), (1, f * 4.4)], [(0, 'a'), (.3, 'e'), (1, 'a')], e, 1.02, 1.7, .2, .8, 1.1, 2.4, .5), 'bp', (850, 4200))
    b = filtro(urro(d, [(0, f * .9), (.1, f * 2.0), (.4, f * 1.8), (1, f * .7)], [(0, 'u'), (.15, 'o'), (.6, 'o'), (1, 'u')], e, .40, 1.5, 1.0, 1, .3, 2.8, 0), 'bp', (88, 330)); b = p(b)   # o peito
    return vale(palco(soma((g, .8), (b, .95), (h, .28, .05), (fole(d, [(0, 420), (.14, 1500), (.6, 1050), (1, 300)], .18, .75), .30)), 1.6, 2600, .30, .02))


@som('ceu_fogo', 2, .95)
def _(v):
    d = 2.9; t = tempo(d); tr = np.abs(E._treme(d, int(SR / 34))); tr = tr / (np.percentile(tr, 90) + 1e-9); e = env(d, (0, 0), (.06, 1), (.68, .88), (1, 0))
    c = pinta(d, lambda T, F: faixa(F, 300 + 70 * np.sin(T * 7 + v), .9) + .75 * faixa(F, 950 + 240 * np.sin(T * 5.2), .8) + .25 * faixa(F, 2600, .7), .75); c = p(satura(p(c) * (.5 + .5 * np.minimum(1.3, tr)), 1.8)) * e
    return palco(soma((c, 1), (massa(105, .7, .12, 2.4, .9) * np.minimum(1, tempo(.7) / .03), .8), (graos(d, 90, (900, 3600), (.002, .009), (.2, .8), [(0, .4), (.4, 1), (1, .3)]), .22)), 1.3, 2300, .28, .02)


@som('ceu_asa', 3, .9)
def _(v): d = .66; return palco(soma((fole(d, [(0, 130), (.42, 560 + 60 * v), (1, 170)], .42, .9, 1.9), 1), (massa(118 + 8 * v, .42, .075, 1.6, .7), .5, .16), (rasga(.24, [(0, 620), (1, 260)], .3, 58, .6), .3, .2)), .8, 1900, .24, .02)


@som('ceu_grifo', 2, .95)
def _(v):
    d = 1.55; f = 88 + 10 * v; g = grito(d * .8, [(0, 900), (.1, 1750 + 140 * v), (.45, 1500), (1, 820)], 31, .5, .4)
    return vale(palco(soma((filtro(g, 'bp', (600, 5200)) * env(d * .8, (0, 0), (.06, 1), (.6, .8), (1, 0)), .55), (urro(d, [(0, f), (.16, f * 1.9), (.5, f * 1.7), (1, f * .8)], [(0, 'o'), (.2, 'a'), (.6, 'a'), (1, 'o')], [(0, 0), (.08, 1), (.6, .8), (1, 0)], .72, 1.4, .5, .9, .4, 2.3, .7), .9, .04)), 1.2, 2800, .28, .02), ((.33, .26, 1700), (.71, .14, 1200)))


@som('ceu_aguia', 3, .85)
def _(v):
    d = (1.25, 1.5, .95)[v]; g = grito(d, [(0, 1900), (.07, 3050 - 160 * v), (.4, 2750 - 120 * v), (1, 1650)], 24 + 3 * v, .4); return vale(sala(filtro(g, 'bp', (900, 6400)) * env(d, (0, 0), (.05, 1), (.55, .85), (1, 0)), 1.0, 3400, .26, .02), ((.35, .22, 2400), (.78, .11, 1700)))


@som('ceu_gargula', 3, .9)
def _(v):
    d = .95; f = 196 + 26 * v; return palco(soma((urro(d, [(0, f * .8), (.2, f * 1.75), (.6, f * 1.4), (1, f * .7)], [(0, 'r'), (.25, 'e'), (.7, 'a'), (1, 'r')], [(0, 0), (.08, 1), (.6, .8), (1, 0)], 1.02, 1.7, .5, 1, .9, 2.4, .6), .9), (range_(d, (34 + 6 * v, 88), (620, 2100)), .5), (entulho(d, 16, (500, 2300), ((0, 1), (1, .2)), (.004, .013)), .22)), 1.1, 2700, .28, .02)


@som('ceu_quebra', 2, .95)
def _(v): return palco(soma((massa(112 + 10 * v, .7, .11, 2.2, .9), 1), (entulho(1.5, 74, (210, 2300), ((0, 1), (.2, .55), (1, .06))), .85, .01), (fole(.9, [(0, 1500), (.2, 700), (1, 240)], .06, .8), .4)), 1.3, 2300, .3, .015)


@som('ceu_choque', 2, .9)
def _(v): return palco(soma((massa(140 + 14 * v, .4, .06, 2, .9), 1, .05), (rasga(.4, [(0, 700), (.3, 2100), (1, 600)], .3, 105, .55), .7), (fole(.6, [(0, 260), (.3, 1300), (1, 320)], .3, .8), .6)), 1.0, 2500, .27, .015)


if __name__ == '__main__':
    import banco as B; B.SONS.update(LISTA); aqui = os.path.dirname(os.path.abspath(__file__)); dest = os.path.join(aqui, '../../3d/som')
    if len(sys.argv) > 2 and sys.argv[1] == 'ver': B.fotos([k for k in LISTA], sys.argv[2], 4); sys.exit()
    from concurrent.futures import ProcessPoolExecutor
    trab = [(k, v) for k in LISTA for v in range(LISTA[k][0])]
    B.MEIO_DOMA = B.MEIO_DOMA + ('ceu_dragao', 'ceu_fogo', 'ceu_quebra')
    with ProcessPoolExecutor() as ex: feitos = list(ex.map(B._um, trab))
    bin_, idx, tot = bytearray(), {}, 0
    for (k, v), (b, m, g) in zip(trab, feitos): idx.setdefault(k, []).append([len(bin_), m, round(float(g), 2), 'ceu']); bin_ += b; tot += m
    open(os.path.join(dest, 'ceu.bin'), 'wb').write(bin_); open(os.path.join(dest, 'ceu.js'), 'w', encoding='utf8').write('// Gerado por scripts/som/ceu.py: não editar. nome: [[começo no ceu.bin, amostras a 24 kHz, volume, banco], ...]\nObject.assign(SOM_BANCO, ' + json.dumps(idx, separators=(',', ':')) + ');\n')
    print(len(LISTA), 'sons,', len(trab), 'variações,', round(tot / 24000, 1), 's,', len(bin_) // 1024, 'KB')
